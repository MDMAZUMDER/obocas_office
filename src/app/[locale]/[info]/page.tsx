import { Information } from "../shop";
import { PinkLibrary } from "../extras";
import { Bar, Foot } from "../shop";
const titles = {
  templates:["Gift templates","গিফট টেমপ্লেট","قوالب الهدايا"],
  ideas:["Gift ideas","গিফট আইডিয়া","أفكار الهدايا"],
  about:["About us","আমাদের কথা","من نحن"],
  privacy:["Privacy","গোপনীয়তা","الخصوصية"],
  terms:["Terms of use","ব্যবহারের শর্ত","شروط الاستخدام"],
  shipping:["Digital delivery","ডিজিটাল ডেলিভারি","التسليم الرقمي"],
  refund:["Refunds","রিফান্ড","الاسترداد"],
  complaints:["Complaints","অভিযোগ","الشكاوى"]
};
export function generateStaticParams(){return Object.keys(titles).map(info=>({info}))}
type Props={params:Promise<{locale:string,info:keyof typeof titles}>};
export async function generateMetadata({params}:Props){
  const {locale,info}=await params;
  const languages=Object.fromEntries(["en","bn","ar"].map(l=>[l,`https://obocas.com/${l}/${info}/`]));
  const description=info==="ideas"?[
    "Find gift ideas for birthdays, anniversaries, Eid and more. Preview our anniversary template or write a personal note for another occasion.",
    "জন্মদিন, বিবাহবার্ষিকী, ঈদসহ নানা উপলক্ষের গিফট আইডিয়া দেখুন। বিবাহবার্ষিকীর টেমপ্লেট ঘুরে দেখুন বা নিজের ভাষায় শুভেচ্ছা লিখুন।",
    "اكتشف أفكار هدايا لأعياد الميلاد وذكرى الزواج والعيد وغيرها. عاين قالب ذكرى الزواج أو اكتب رسالة شخصية لمناسبة أخرى."
  ][["en","bn","ar"].indexOf(locale)]:undefined;
  return {description,title:titles[info][["en","bn","ar"].indexOf(locale)]+" · OBocas",alternates:{canonical:languages[locale],languages}};
}
export default async function Page({params}:Props){
  const {info}=await params;
  return <div className="studio"><Bar route={info+"/"}/>{info==="templates"?<PinkLibrary/>:<Information route={info}/>}<Foot/></div>
}
