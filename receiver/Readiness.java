package com.obocas.receiver;

final class Readiness {
    enum Status { ACTIVE, INACTIVE, DENIED, LIMITED, NETWORK, UNKNOWN }

    static String server(Status a,Status b){
        boolean valid=a==Status.ACTIVE||a==Status.INACTIVE||b==Status.ACTIVE||b==Status.INACTIVE;
        if(a==Status.DENIED||b==Status.DENIED)return "সার্ভার সাড়া দিয়েছে · কী বা অনুরোধ প্রত্যাখ্যাত";
        if(valid)return "সার্ভার সংযুক্ত · কী সঠিক";
        if(a==Status.LIMITED||b==Status.LIMITED)return "সার্ভার ব্যস্ত · কিছুক্ষণ পর চেষ্টা করুন";
        return "সংযোগ নিশ্চিত হয়নি · ইন্টারনেট দেখে আবার চেষ্টা করুন";
    }
    static String result(Status status,String local){
        switch(status){
            case ACTIVE: return local.isEmpty()?"অটো যাচাইয়ের সেটআপ প্রস্তুত":"সার্ভার চালু · "+(local.startsWith("ম্যানুয়াল")?local:"ম্যানুয়াল যাচাই · "+local);
            case INACTIVE: return "অ্যাডমিনে পেমেন্ট ও সক্রিয় নম্বর মিলিয়ে নিন। নম্বর বদলালে নতুন কী লাগবে।";
            case DENIED: return "Receiver Key যাচাই করুন";
            case LIMITED: return "অনুরোধের সীমা শেষ · পরে চেষ্টা করুন";
            default: return "যাচাই করা যায়নি · আবার চেষ্টা করুন";
        }
    }
}
