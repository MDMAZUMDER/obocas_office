package com.obocas.receiver;
import java.util.regex.*;
final class Credit {
    final String tx, sender;
    final int amount;
    private Credit(Matcher m){
        amount=Integer.parseInt(m.group(1).replace(",",""));
        sender=m.group(2);tx=m.group(3).toUpperCase(java.util.Locale.ROOT);
    }
    // Fail closed on masked numbers, free-form references or unknown notification layouts.
    private static final Pattern incoming=Pattern.compile(
        "^(?:You have received|Received|Money Received:?|Cash In Received:?) (?:Tk\\.?|BDT|৳) ?([0-9]{1,5}|[0-9]{1,2},[0-9]{3})(?:\\.00)? from (?:\\+?88)?(01[3-9][0-9]{8})[. ]+"+
        "(?:(?:Fee|Balance)[: ]+Tk[. ]+[0-9,.]+[. ]+){0,2}(?:TrxID|TxnID|Transaction ID|TxID)[: ]+([A-Z0-9]{6,32})(?: at [0-9:/ .-]+)?[.]?$",Pattern.CASE_INSENSITIVE);
    static Credit parse(String raw){
        if(raw==null||raw.length()>300)return null;
        Matcher m=incoming.matcher(raw.trim().replaceAll("\\s+"," "));
        return m.matches()?new Credit(m):null;
    }
}
