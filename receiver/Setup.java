package com.obocas.receiver;
import android.app.*;
import android.os.Bundle;
import android.widget.*;
import android.content.*;
import android.text.InputType;
import android.provider.Settings;
import android.view.WindowManager;

public class Setup extends Activity {
    TextView server,bkash,nagad;
    Button check;
    int revision;
    final java.util.concurrent.ExecutorService checks=java.util.concurrent.Executors.newSingleThreadExecutor();

    boolean allowed(){
        return getSystemService(NotificationManager.class).isNotificationListenerAccessGranted(new ComponentName(this,Wallet.class));
    }
    String local(String pkg){
        if(!allowed())return "নোটিফিকেশন অনুমতি বাকি";
        if(!Wallet.listening)return "নোটিফিকেশন সেবা সংযুক্ত হয়নি। অনুমতি দেখে আবার চেষ্টা করুন।";
        try{
            if(!getPackageManager().getApplicationInfo(pkg,0).enabled)return "ওয়ালেট অ্যাপ বন্ধ";
            if(!"com.android.vending".equals(getPackageManager().getInstallSourceInfo(pkg).getInstallingPackageName()))
                return "Play Store থেকে ইনস্টল যাচাই হয়নি";
        }catch(Exception e){return "ওয়ালেট অ্যাপ পাওয়া যায়নি";}
        return "";
    }
    Readiness.Status probe(String key,String provider){
        try{
            org.json.JSONObject response=Wallet.send(new org.json.JSONObject()
                .put("direction","check").put("provider",provider),key);
            if(Boolean.TRUE.equals(response.opt("active")))return Readiness.Status.ACTIVE;
            if(Boolean.FALSE.equals(response.opt("accepted")))return Readiness.Status.INACTIVE;
        }catch(Wallet.ResponseError e){
            if(e.code==403||e.code==401)return Readiness.Status.DENIED;
            if(e.code==429)return Readiness.Status.LIMITED;
        }catch(java.io.IOException e){return Readiness.Status.NETWORK;}
        catch(Exception ignored){}
        return Readiness.Status.UNKNOWN;
    }
    void resetCheck(){
        revision++;
        check.setEnabled(true);
        server.setText(config.contains("key")?"সার্ভার · পরীক্ষা বাকি":"আগে Receiver Key দিয়ে সংযোগ চালু করুন");
        bkash.setText("বিকাশ · —");
        nagad.setText("নগদ · —");
    }
    void testConnection(){
        resetCheck();
        final int version=revision;
        String token=config.getString("key","");
        if(token.isEmpty())return;
        check.setEnabled(false);
        server.setText("সার্ভার ও কী যাচাই হচ্ছে…");
        checks.execute(()->{
            Readiness.Status a=probe(token,"bkash");
            if(!token.equals(config.getString("key",""))||Thread.currentThread().isInterrupted())return;
            Readiness.Status b=probe(token,"nagad");
            runOnUiThread(()->{
                if(isDestroyed()||isFinishing()||version!=revision)return;
                check.setEnabled(true);
                server.setText(Readiness.server(a,b));
                bkash.setText("বিকাশ · "+Readiness.result(a,local("com.bKash.customerapp")));
                nagad.setText("নগদ · "+Readiness.result(b,local("com.konasl.nagad")));
            });
        });
    }
    public void onDestroy(){revision++;checks.shutdownNow();super.onDestroy();}
    SharedPreferences config;
    TextView state;
    LinearLayout box;
    int dp(int n){return (int)(getResources().getDisplayMetrics().density*n);}
    TextView text(String s,int size){
        TextView t=new TextView(this);t.setText(s);t.setTextSize(size);
        t.setTextColor(0xff49263d);t.setPadding(0,dp(10),0,dp(10));box.addView(t);return t;
    }
    EditText field(String hint,boolean password){
        EditText t=new EditText(this);t.setHint(hint);
        t.setInputType(password?InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD:InputType.TYPE_CLASS_PHONE);
        t.setImportantForAutofill(2);box.addView(t);return t;
    }
    Button button(String label){
        Button b=new Button(this);b.setText(label);b.setTextColor(0xffad1958);box.addView(b);return b;
    }
    public void onCreate(Bundle b){
        super.onCreate(b);getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        config=getSharedPreferences("wallet",0);
        ScrollView scroll=new ScrollView(this);
        box=new LinearLayout(this);box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(22),dp(48),dp(22),dp(48));scroll.addView(box);setContentView(scroll);
        text("Obocas Receiver · 0.3",24);
        text("শুধু নিজের ব্যবসার ফোনে ব্যবহার করুন। Android নোটিফিকেশন অ্যাক্সেস দিলে অন্য অ্যাপের নোটিফিকেশনও পাওয়া সম্ভব। এই অ্যাপ শুধু Play Store থেকে ইনস্টল করা বিকাশ ও নগদের জমার বার্তা থেকে নম্বর, পরিমাণ, সময় ও TrxID Obocas সার্ভারে পাঠায়। ব্যক্তিগত জমাও এর মধ্যে পড়তে পারে।",15);
        text("সার্ভার: obocas-office.md-masum-2324.chatgpt.site",13);
        state=text("",16);
        check=button("সার্ভার ও পেমেন্ট যাচাই করুন");
        check.setOnClickListener(v->testConnection());
        server=text("",16);bkash=text("",16);nagad=text("",16);
        text("শুধু সেটআপ পরীক্ষা হবে। ওয়ালেটে সঠিক নম্বরে লগইন ও জমার নোটিফিকেশন চালু আছে কি না নিজে দেখুন। টাকা পাঠাতে হবে না।",14);
        EditText key=field("অ্যাডমিন থেকে রিসিভার কী",true);
        CheckBox confirm=new CheckBox(this);confirm.setText("অ্যাডমিনের সক্রিয় নম্বর এই ফোনে মিলিয়েছি এবং তথ্য পাঠাতে সম্মত।");box.addView(confirm);
        button("সংযোগ চালু করুন").setOnClickListener(v->{
            String k=key.getText().toString().trim();
            if(!confirm.isChecked()||!k.matches("[0-9a-f]{64}")){
                state.setText("সম্মতি ও অ্যাপ কী যাচাই করুন।");return;
            }
            config.edit().clear().putString("key",k).apply();
            key.setText("");confirm.setChecked(false);update();testConnection();
        });
        button("নোটিফিকেশন অনুমতি দেখুন").setOnClickListener(v->startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)));
        button("বন্ধ করুন ও অ্যাপ কী মুছুন").setOnClickListener(v->{
            config.edit().clear().apply();key.setText("");update();resetCheck();
        });
        text("বন্ধ করার পর Android সেটিংসে অনুমতি সরান এবং অ্যাডমিন প্যানেলে কী বাতিল করুন। জমা না মিললে ওয়ালেটের ইতিহাস দেখে হাতে যাচাই করুন।",14);
    }
    void update(){
        boolean allowed=getSystemService(NotificationManager.class).isNotificationListenerAccessGranted(new ComponentName(this,Wallet.class));
        state.setText(!config.contains("key")?"বন্ধ":!allowed?"নোটিফিকেশন অনুমতি বাকি":config.getString("result","কী সেভ হয়েছে · নোটিফিকেশন অনুমতি আছে"));
    }
    public void onResume(){super.onResume();update();resetCheck();}
}
