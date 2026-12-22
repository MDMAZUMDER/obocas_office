package com.obocas.receiver;
public class CreditTest {
 public static void main(String[] args) {
    Credit c=Credit.parse("You have received Tk 1,200.00 from 01700000000. Fee Tk 0.00. Balance Tk 5,500.00. TrxID AB12345678 at 10/01/2026 15:00");
    if(c==null||c.amount!=1200||!c.tx.equals("AB12345678")||!c.sender.equals("01700000000"))throw new AssertionError();
    if(Credit.parse("Money Received: BDT 35 from 01800000000. TxnID: NAG12345")==null)throw new AssertionError();
    for(String invalid:new String[]{"You have sent Tk 35 from 01800000000. TrxID ABC12345","Received Tk 35.50 from 01800000000. TrxID ABC12345","Received Tk 35 from 018****0000. TrxID ABC12345","OTP 494920","Received Tk 35 from 01800000000. Ref fake TrxID ABC12345"})
        if(Credit.parse(invalid)!=null)throw new AssertionError();
    System.out.println("Receiver examples passed");
 }
}
