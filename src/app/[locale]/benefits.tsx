import {useShop,useCopy} from "./shop";
export function Benefits(){
  const w=useCopy(), {payment:p}=useShop();
  return <div className="gift-benefits">
    <strong>{w("Gift link + printable QR","গিফট লিংক ও প্রিন্টযোগ্য কিউআর","رابط الهدية ورمز QR للطباعة")}</strong>
    <div>{w("No recipient account needed. Choose 90 days or no automatic expiry.","প্রাপকের অ্যাকাউন্ট লাগে না। চাইলে ৯০ দিন পর লিংক বন্ধ হবে, নইলে মেয়াদ নেই।","لا يحتاج المستلم إلى حساب. اختر ٩٠ يوماً أو رابطاً بلا انتهاء تلقائي.")}</div>
    {p.enabled&&<bdi>{[p.bkash&&"bKash",p.nagad&&"Nagad"].filter(Boolean).join(" · ")}</bdi>}
  </div>
}
export function FaqSchema({rows}:{rows:{title:string,body:string}[]}){
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
    "@context":"https://schema.org","@type":"FAQPage",
    mainEntity:rows.map(r=>({"@type":"Question",name:r.title,acceptedAnswer:{"@type":"Answer",text:r.body}}))
  }).replaceAll("<","\\u003c")}}/>
}
