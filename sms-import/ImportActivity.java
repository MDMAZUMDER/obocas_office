package com.obocas.smsimport;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.widget.*;
import android.view.WindowManager;

public class ImportActivity extends Activity {
    private LinearLayout panel;
    private void label(String text,int size){
        TextView v=new TextView(this);v.setText(text);v.setTextSize(size);
        v.setTextColor(0xff54203e);v.setPadding(0,20,0,16);panel.addView(v);
    }
    private EditText input(String hint, String value){
        EditText field=new EditText(this);field.setHint(hint);field.setText(value);
        field.setSingleLine();field.setSaveEnabled(false);field.setImportantForAutofill(2);
        panel.addView(field);return field;
    }
    public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        ScrollView scroll=new ScrollView(this);scroll.setBackgroundColor(0xfffff4f8);
        panel=new LinearLayout(this);panel.setOrientation(LinearLayout.VERTICAL);
        int pad=(int)(24*getResources().getDisplayMetrics().density);
        panel.setPadding(pad,pad*3,pad,pad*2);scroll.addView(panel);setContentView(scroll);
        label("Obocas · SMS Import",24);
        Intent intent=getIntent();
        String raw=Intent.ACTION_SEND.equals(intent.getAction())?intent.getStringExtra(Intent.EXTRA_TEXT):null;
        setIntent(new Intent());
        if(raw==null){
            label("Messages থেকে একটি বিকাশ বা নগদ পেমেন্ট SMS বেছে Share → Obocas SMS Import চাপুন।",17);
            return;
        }
        Slip slip=Slip.parse(raw);
        if(slip==null){label("একটি পেমেন্টের আইডি ও টাকার পরিমাণ শনাক্ত করা যায়নি। নিরাপত্তা কোড বা একাধিক মেসেজ পাঠাবেন না।",17);return;}
        label("তথ্য মিলিয়ে নিন। শুধু এই তিনটি তথ্য ব্রাউজারে যাবে। প্রেরক নির্বাচন ও আপলোড অ্যাডমিন প্যানেলে হবে।",16);
        label("Transaction ID",14);label(slip.tx,20);
        label("Amount",14);label("৳"+slip.amount,20);
        label("ঢাকার সময় · YYYY-MM-DD HH:mm:ss",15);
        EditText time=input("2026-01-31 14:30:00",slip.time);
        Button send=new Button(this);send.setText("অ্যাডমিন প্যানেলে খুলুন");
        send.setBackgroundColor(0xffb01b60);send.setTextColor(0xffffffff);panel.addView(send);
        send.setOnClickListener(v->{
            String date=Slip.normalize(time.getText().toString());
            if(date.isEmpty()){time.setError("SMS-এর সঠিক সময় লিখুন");return;}
            Uri url=Uri.parse("https://obocas.com/bn/admin/").buildUpon()
                .fragment("slip="+slip.tx+","+slip.amount+","+date.replace(' ','T')).build();
            try{startActivity(new Intent(Intent.ACTION_VIEW,url));finish();}
            catch(android.content.ActivityNotFoundException e){label("ব্রাউজার পাওয়া যায়নি",16);}
        });
    }
}
