package com.obocas.smsimport;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.ResolverStyle;

final class Slip {
    final String tx,amount,time;
    private Slip(String id,String value,String date){tx=id;amount=value;time=date;}
    private static String single(String s,String regex){
        Matcher m=Pattern.compile(regex).matcher(s);
        if(!m.find())return "";
        String value=m.group(1);
        return m.find()?"":value;
    }
    static Slip parse(String text){
        if(text==null || text.length()>2000)return null;
        String s=text.toUpperCase(Locale.ROOT);
        for(int i=0;i<10;i++)s=s.replace((char)('০'+i),(char)('0'+i));
        if(s.matches("(?s).*(?:SECURITY|LOGIN|SIGN IN|CODE|DO NOT SHARE|NEVER SHARE|ONE.TIME|ওটিপি|কোড|গোপন|নিরাপত্তা|লগইন|FAILED|REVERSED|REFUND|OTP|PASSWORD|PASSCODE|SECRET|\\bPIN\\b|পিন|ওটিপি|পাসওয়ার্ড|VERIFICATION CODE|DEBITED|YOU HAVE SENT|CASH OUT).*"))return null;
        if(!Pattern.compile("\\b(?:RECEIVED|CREDITED)\\b|পেয়েছেন|পেয়েছেন|জমা হয়েছে").matcher(s).find())return null;
        String id=single(s,"(?:TRX|TXN?|TRANSACTION|ট্রানজেকশন)\\s*(?:ID|আইডি)\\s*[:#-]?\\s*([A-Z0-9]{6,32})\\b");
        String raw=single(s,"(?:RECEIVED|CREDITED|AMOUNT|পরিমাণ)\\s*[:=-]?\\s*(?:TK\\.?|BDT|৳|টাকা)?\\s*([0-9][0-9,]*(?:\\.[0-9]+)?)");
        if(raw.isEmpty())raw=single(s,"(?:TK\\.?|BDT|৳)\\s*([0-9][0-9,]*(?:\\.[0-9]+)?)");
        if(id.isEmpty()||!raw.matches("(?:[0-9]{1,5}|[0-9]{1,2},[0-9]{3})(?:\\.00?)?"))return null;
        int n=Integer.parseInt(raw.replace(",","").split("\\.")[0]);
        if(n<1||n>25000)return null;
        String date=single(s,"\\b([0-9]{1,4}[-/][0-9]{1,2}[-/][0-9]{2,4}[ T,]+[0-9]{1,2}:[0-9]{2}(?::[0-9]{2})?\\s*(?:AM|PM)?)\\b");
        return new Slip(id,Integer.toString(n),normalize(date));
    }
    static String normalize(String date){
        String d=date.trim().replace('/','-').replaceAll("[T, ]+"," ").replaceAll(" *(AM|PM)$"," $1");
        for(String fmt:new String[]{"d-M-uuuu","uuuu-M-d","d-M-uu"})try{
            String pattern=fmt+(d.endsWith("M")?" h:mm[:ss] a":" H:mm[:ss]");
            return LocalDateTime.parse(d,DateTimeFormatter.ofPattern(pattern,Locale.ENGLISH).withResolverStyle(ResolverStyle.STRICT))
                .format(DateTimeFormatter.ofPattern("uuuu-MM-dd HH:mm:ss",Locale.ROOT));
        }catch(java.time.DateTimeException ignored){}
        return "";
    }
}
