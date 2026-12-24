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
    boolean automatic(){
        return config.getBoolean("automatic",config.contains("key") && allowed());
    }
    String local(String pkg){
        if(!automatic())return "ম্যানুয়াল যাচাই";
        if(!allowed())return "নোটিফিকেশন অনুমতি বাকি";
        if(!Wallet.listening)return "নোটিফিকেশন সেবা সংযুক্ত হয়নি। অনুমতি দেখে আবার চেষ্টা করুন।";
        try{
            if(!getPackageManager().getApplicationInfo(pkg,0).enabled)return "ওয়ালেট অ্যাপ বন্ধ";
            if(!"com.android.vending".equals(getPackageManager().getInstallSourceInfo(pkg).getInstallingPackageName()))
                return "Play Store থেকে ইনস্টল যাচাই হয়নি";
        }catch(Exception e){return "ম্যানুয়াল যাচাই · অটো যাচাই উপলব্ধ নেই";}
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
        text("Obocas Receiver · 0.5",24);
        text("শুধু নিজের ব্যবসার ফোনে ব্যবহার করুন। Android নোটিফিকেশন অ্যাক্সেস দিলে অন্য অ্যাপের নোটিফিকেশনও পাওয়া সম্ভব। এই অ্যাপ শুধু Play Store থেকে ইনস্টল করা বিকাশ ও নগদের জমার বার্তা থেকে নম্বর, পরিমাণ, সময় ও TrxID Obocas সার্ভারে পাঠায়। ব্যক্তিগত জমাও এর মধ্যে পড়তে পারে।",15);
        text("সার্ভার: obocas-office.md-masum-2324.chatgpt.site",13);
        state=text("",16);
        check=button("সার্ভার ও পেমেন্ট যাচাই করুন");
        check.setOnClickListener(v->testConnection());
        server=text("",16);bkash=text("",16);nagad=text("",16);
        text("ম্যানুয়াল যাচাইয়ে ওয়ালেট অ্যাপ বা নোটিফিকেশন অনুমতি লাগে না। টাকা জমা নিশ্চিত করে অ্যাডমিন প্যানেল থেকে অনুমোদন দিন।",14);
        lookupPanel();
        CheckBox auto=new CheckBox(this);
        auto.setText("অটো যাচাই (ঐচ্ছিক) · ফোনে সংশ্লিষ্ট ওয়ালেট ও নোটিফিকেশন অনুমতি লাগবে");
        auto.setChecked(automatic());box.addView(auto);
        if(!config.contains("automatic"))config.edit().putBoolean("automatic",auto.isChecked()).apply();
        auto.setOnCheckedChangeListener((v,on)->{
            config.edit().putBoolean("automatic",on).remove("result").apply();
            update();resetCheck();
        });
        EditText key=field("অ্যাডমিন থেকে রিসিভার কী",true);
        CheckBox confirm=new CheckBox(this);confirm.setText("অ্যাডমিনের সক্রিয় নম্বর মিলিয়েছি এবং নির্বাচিত পদ্ধতিতে সম্মত।");box.addView(confirm);
        button("সংযোগ চালু করুন").setOnClickListener(v->{
            String k=key.getText().toString().trim();
            if(!confirm.isChecked()||!k.matches("[0-9a-f]{64}")){
                state.setText("সম্মতি ও অ্যাপ কী যাচাই করুন।");return;
            }
            config.edit().clear().putString("key",k).putBoolean("automatic",auto.isChecked()).apply();
            key.setText("");confirm.setChecked(false);update();testConnection();
        });
        button("অটো যাচাইয়ের অনুমতি (ঐচ্ছিক)").setOnClickListener(v->startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)));
        button("বন্ধ করুন ও অ্যাপ কী মুছুন").setOnClickListener(v->{
            auto.setChecked(false);config.edit().clear().apply();key.setText("");update();resetCheck();
        });
        text("বন্ধ করার পর Android সেটিংসে অনুমতি সরান এবং অ্যাডমিন প্যানেলে কী বাতিল করুন। জমা না মিললে ওয়ালেটের ইতিহাস দেখে হাতে যাচাই করুন।",14);
    }
    TextView historyResult;
    void lookupPanel(){
        text("পুরোনো পেমেন্ট খুঁজুন",19);
        Spinner provider=new Spinner(this);
        provider.setAdapter(new ArrayAdapter<String>(this,android.R.layout.simple_spinner_dropdown_item,new String[]{"বিকাশ","নগদ"}));
        box.addView(provider);
        EditText tx=field("Transaction ID",false);
        tx.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_FLAG_CAP_CHARACTERS|InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
        tx.setSingleLine(true);
        Button search=button("আইডি যাচাই করুন");
        historyResult=text("",16);
        search.setOnClickListener(v->{
            String token=config.getString("key","");
            String id=tx.getText().toString().trim().toUpperCase(java.util.Locale.ROOT);
            if(token.isEmpty()){historyResult.setText("আগে Receiver Key সেভ করুন");return;}
            if(!id.matches("[A-Z0-9]{6,32}")){historyResult.setText("৬–৩২টি ইংরেজি অক্ষর বা সংখ্যা দিয়ে পুরো আইডি লিখুন");return;}
            boolean first=provider.getSelectedItemPosition()==0;
            String label=(first?"বিকাশ · ":"নগদ · ")+id+" · ";
            search.setEnabled(false);
            historyResult.setText(label+"খোঁজা হচ্ছে…");
            checks.execute(()->{
                String result;
                try{
                    org.json.JSONObject data=new org.json.JSONObject().put("direction","lookup")
                        .put("provider",first?"bkash":"nagad").put("tx",id);
                    result=Readiness.history(Wallet.send(data,token).getString("status"));
                }catch(Wallet.ResponseError e){
                    result=e.code==403?"কী ও সক্রিয় নম্বর যাচাই করুন":"কিছুক্ষণ পর আবার চেষ্টা করুন";
                }catch(Exception e){result="সংযোগ যাচাই করে আবার চেষ্টা করুন";}
                final String message=label+result;
                runOnUiThread(()->{
                    if(isFinishing()||isDestroyed())return;
                    search.setEnabled(true);
                    if(token.equals(config.getString("key","")))historyResult.setText(message);
                });
            });
        });
    }
    void update(){
        historyResult.setText("");
        boolean allowed=getSystemService(NotificationManager.class).isNotificationListenerAccessGranted(new ComponentName(this,Wallet.class));
        state.setText(!config.contains("key")?"বন্ধ":!automatic()?"কী সেভ হয়েছে · ম্যানুয়াল যাচাই":!allowed?"ম্যানুয়াল যাচাই · অটো যাচাইয়ের অনুমতি বন্ধ":config.getString("result","কী সেভ হয়েছে · নোটিফিকেশন অনুমতি আছে"));
    }
    public void onResume(){super.onResume();update();resetCheck();}
}
