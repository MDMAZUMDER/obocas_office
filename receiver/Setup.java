package com.obocas.receiver;
import android.app.*;
import android.os.Bundle;
import android.widget.*;
import android.content.*;
import android.text.InputType;
import android.provider.Settings;
import android.view.WindowManager;

public class Setup extends Activity {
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
        text("Obocas Receiver · পরীক্ষা",24);
        text("শুধু নিজের ব্যবসার ফোনে ব্যবহার করুন। Android নোটিফিকেশন অ্যাক্সেস দিলে অন্য অ্যাপের নোটিফিকেশনও পাওয়া সম্ভব। এই অ্যাপ শুধু Play Store থেকে ইনস্টল করা বিকাশ ও নগদের জমার বার্তা থেকে নম্বর, পরিমাণ, সময় ও TrxID Obocas সার্ভারে পাঠায়। ব্যক্তিগত জমাও এর মধ্যে পড়তে পারে।",15);
        text("সার্ভার: obocas-office.md-masum-2324.chatgpt.site",13);
        state=text("",16);
        EditText bk=field("bKash · 01XXXXXXXXX",false), ng=field("Nagad · 01XXXXXXXXX",false), key=field("Obocas অ্যাপ কী · PIN নয়",true);
        bk.setText(config.getString("bkash",""));ng.setText(config.getString("nagad",""));
        CheckBox confirm=new CheckBox(this);confirm.setText("নম্বর মিলিয়েছি। এই তথ্য পাঠাতে সম্মত।");box.addView(confirm);
        button("সংযোগ চালু করুন").setOnClickListener(v->{
            String a=bk.getText().toString().trim(),n=ng.getText().toString().trim(),k=key.getText().toString().trim();
            if(!confirm.isChecked()||!k.matches("[0-9a-f]{64}")||(a+n).isEmpty()||(!a.isEmpty()&&!a.matches("01[3-9][0-9]{8}"))||(!n.isEmpty()&&!n.matches("01[3-9][0-9]{8}"))){
                state.setText("নম্বর, সম্মতি ও অ্যাপ কী যাচাই করুন।");return;
            }
            config.edit().clear().putString("bkash",a).putString("nagad",n).putString("key",k).apply();
            key.setText("");confirm.setChecked(false);update();
        });
        button("নোটিফিকেশন অনুমতি দেখুন").setOnClickListener(v->startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)));
        button("বন্ধ করুন ও অ্যাপ কী মুছুন").setOnClickListener(v->{
            config.edit().clear().apply();bk.setText("");ng.setText("");key.setText("");update();
        });
        text("বন্ধ করার পর Android সেটিংসে অনুমতি সরান এবং অ্যাডমিন প্যানেলে কী বাতিল করুন। জমা না মিললে ওয়ালেটের ইতিহাস দেখে হাতে যাচাই করুন।",14);
    }
    void update(){
        boolean allowed=getSystemService(NotificationManager.class).isNotificationListenerAccessGranted(new ComponentName(this,Wallet.class));
        state.setText(!config.contains("key")?"বন্ধ":!allowed?"নোটিফিকেশন অনুমতি বাকি":config.getString("result","চালু · প্রথম জমার অপেক্ষা"));
    }
    public void onResume(){super.onResume();update();}
}
