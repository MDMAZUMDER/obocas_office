package com.obocas.receiver;

final class Readiness {
    static String history(String status){
        switch(status){
            case "used":return "পরিশোধিত · গিফটে ব্যবহৃত";
            case "paid":return "পরিশোধিত · আইডি আগেই গৃহীত";
            case "pending":return "যাচাই বাকি";
            case "expired":return "অর্ডারের মেয়াদ শেষ";
            case "missing":return "এই নম্বরের Obocas অর্ডারে আইডি পাওয়া যায়নি। টাকা পাঠানো হয়ে থাকলে আবার পাঠাবেন না।";
            default:return "যাচাই করা যায়নি";
        }
    }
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
