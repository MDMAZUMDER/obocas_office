package com.obocas.receiver;
import android.service.notification.*;
import android.app.Notification;
import android.content.SharedPreferences;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;
import javax.net.ssl.HttpsURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

public class Wallet extends NotificationListenerService {
    static volatile boolean listening;
    public void onListenerConnected(){listening=true;}
    public void onListenerDisconnected(){listening=false;}
    static class ResponseError extends java.io.IOException {
        final int code;
        ResponseError(int code){this.code=code;}
    }
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    public void onNotificationPosted(StatusBarNotification n){
        String pkg=n.getPackageName();
        String provider=pkg.equals("com.bKash.customerapp")?"bkash":pkg.equals("com.konasl.nagad")?"nagad":null;
        if(provider==null||!pkg.equals(n.getOpPkg()))return;
        SharedPreferences settings=getSharedPreferences("wallet",0);
        String key=settings.getString("key","");
        if(key.isEmpty()||!settings.getBoolean("automatic",true))return;
        try{
            if(!"com.android.vending".equals(getPackageManager().getInstallSourceInfo(pkg).getInstallingPackageName()))return;
        }catch(Exception e){return;}
        Notification note=n.getNotification();
        CharSequence text=note.extras.getCharSequence(Notification.EXTRA_BIG_TEXT);
        if(text==null)text=note.extras.getCharSequence(Notification.EXTRA_TEXT);
        Credit credit=Credit.parse(text==null?null:text.toString());
        if(credit==null)return;
        long received=n.getPostTime()/1000;
        worker.execute(()->{
            if(!settings.getBoolean("automatic",true)||!key.equals(settings.getString("key","")))return;
            String status="যাচাই হয়নি · ওয়ালেট দেখুন";
            try{
                JSONObject check=new JSONObject().put("direction","check").put("provider",provider);
                if(!send(check,key).optBoolean("active")||!settings.getBoolean("automatic",true)||!key.equals(settings.getString("key","")))return;
                JSONObject data=new JSONObject().put("direction","credit").put("provider",provider)
                    .put("sender",credit.sender).put("tx",credit.tx)
                    .put("amount",credit.amount).put("received",received);
                if(send(data,key).optBoolean("accepted"))status="সার্ভারে পাঠানো হয়েছে · অ্যাডমিনে মিলিয়ে নিন";
            }catch(Exception ignored){}
            if(settings.getBoolean("automatic",true)&&key.equals(settings.getString("key","")))settings.edit().putString("result",status).apply();
        });
    }
    static JSONObject send(JSONObject data,String key)throws Exception{
        byte[] body=data.toString().getBytes(StandardCharsets.UTF_8);
        HttpsURLConnection c=(HttpsURLConnection)new URL("https://obocas-office.md-masum-2324.chatgpt.site/api/payments/receipt").openConnection();
        try{
            c.setConnectTimeout(6000);c.setReadTimeout(6000);c.setInstanceFollowRedirects(false);
            c.setDoOutput(true);c.setRequestMethod("POST");c.setRequestProperty("Content-Type","application/json");
            c.setRequestProperty("Authorization","Bearer "+key);c.setFixedLengthStreamingMode(body.length);
            try(java.io.OutputStream out=c.getOutputStream()){out.write(body);}
            int code=c.getResponseCode();
            if(code!=200)throw new ResponseError(code);
            try(java.io.BufferedReader in=new java.io.BufferedReader(new java.io.InputStreamReader(c.getInputStream(),StandardCharsets.UTF_8))){
                return new JSONObject(in.readLine());
            }
        }finally{c.disconnect();}
    }
    public void onDestroy(){listening=false;worker.shutdownNow();super.onDestroy();}
}
