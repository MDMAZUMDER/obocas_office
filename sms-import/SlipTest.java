package com.obocas.smsimport;
public class SlipTest {
 public static void main(String[] args){
  Slip b=Slip.parse("You have received Tk 1,200.00 from 01900000000. Balance Tk 8,000.00. TrxID ABC12345 at 12/03/2026 14:30");
  if(!b.amount.equals("1200")||!b.tx.equals("ABC12345")||!b.time.equals("2026-03-12 14:30:00"))throw new AssertionError(b.time);
  Slip n=Slip.parse("Money Received: BDT ৩৫০.00 TxnID: NAG1234 2026-04-30 02:50:03 PM");
  if(!n.time.equals("2026-04-30 14:50:03")||!n.amount.equals("350"))throw new AssertionError(n.time);
  for(String t:new String[]{"Received Tk 200 TrxID TEST123 security code 234567","Received Tk 200 TrxID TEST123 OTP 212323","OTP 123456 Tk 200 TrxID TEST123","Received Tk 35.25 TrxID TEST123","Tk 200 TrxID ABC123 TrxID DEF456","You have sent Tk 200 TrxID ABC123"})if(Slip.parse(t)!=null)throw new AssertionError();
  System.out.println("Slip checks passed");
 }
}
