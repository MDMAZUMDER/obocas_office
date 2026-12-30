import Studio from "./studio";
export async function generateMetadata({params}:{params:Promise<{locale:string}>}){
  const {locale}=await params;
  const languages=Object.fromEntries(["bn","en","ar"].map(l=>[l,"https://obocas.com/"+l+"/"]));
  return {
    title:locale==="bn"?"ব্যক্তিগত ডিজিটাল উপহার · OBocas":locale==="ar"?"هدايا رقمية مخصصة · OBocas":"Personalized digital gifts · OBocas",
    description:locale==="bn"?"ছবি আর চিঠি দিয়ে সাজান। লিংক বা কিউআর কোডে পাঠান।":locale==="ar"?"أضف صورك ورسالتك وشارك الهدية برابط أو رمز QR.":"Add your photos and letter, preview your gift and share by link or QR code.",
    alternates:{languages,canonical:languages[locale]}
  }
}
export default function Home() {
  return <Studio pink />;
}
