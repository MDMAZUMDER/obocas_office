package com.obocas.receiver;
import static com.obocas.receiver.Readiness.Status.*;
public class ReadinessTest {
    public static void main(String[] args){
        if(!Readiness.server(ACTIVE,INACTIVE).contains("কী সঠিক"))throw new AssertionError();
        if(!Readiness.server(DENIED,DENIED).contains("প্রত্যাখ্যাত"))throw new AssertionError();
        if(!Readiness.result(ACTIVE,"").contains("প্রস্তুত"))throw new AssertionError();
        if(!Readiness.result(ACTIVE,"ম্যানুয়াল যাচাই").equals("সার্ভার চালু · ম্যানুয়াল যাচাই"))throw new AssertionError();
        for(Readiness.Status s:Readiness.Status.values()){
            if(s!=ACTIVE && Readiness.result(s,"").contains("প্রস্তুত"))throw new AssertionError();
            if(Readiness.result(s,"বন্ধ").contains("প্রস্তুত"))throw new AssertionError();
        }
        for(String s:new String[]{"used","paid","pending","expired","missing"})if(Readiness.history(s).equals(Readiness.history("unknown")))throw new AssertionError();
        System.out.println("Readiness tests passed");
    }
}
