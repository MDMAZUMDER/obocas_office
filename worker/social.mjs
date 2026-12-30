const origin="https://obocas.com";
const image=origin+"/obocas-gift-v1.jpg";
const labels={
  en:["en_US","Personalized digital gifts","Create a surprise with your photos, music and a personal message.","Preview","Personalize","Store manager"],
  bn:["bn_BD","ব্যক্তিগত ডিজিটাল উপহার","ছবি, গান আর নিজের বার্তা দিয়ে তৈরি করুন প্রিয়জনের জন্য সারপ্রাইজ।","দেখুন","সাজান","সাইট পরিচালনা"],
  ar:["ar_SA","هدايا رقمية مخصصة","اصنع مفاجأة بصورك وموسيقاك ورسالتك الشخصية.","معاينة","تخصيص","إدارة المتجر"]
};
export function social(html,path,item,description){
  const [,lang,section]=path.split("/");
  const [locale,gifts,body,preview,edit,admin]=labels[lang]||labels.en;
  const action=section==="edit"?edit:section==="admin"?admin:["detail","templates"].includes(section)?preview:"";
  const title=[action,item?.names?.[lang]||item?.title||(section==="admin"?"":gifts),"OBocas"].filter(Boolean).join(" · ");
  const desc=description||item?.descriptions?.[lang]||body;
  const tags={"og:type":"website","og:site_name":"OBocas","og:locale":locale,"og:title":title,"og:description":desc,
    "og:url":origin+path,"og:image":image,"og:image:secure_url":image,"og:image:type":"image/jpeg","og:image:width":"1200","og:image:height":"630",
    "og:image:alt":"OBocas · "+gifts,"twitter:card":"summary_large_image","twitter:title":title,"twitter:description":desc,"twitter:image":image,"twitter:image:alt":"OBocas · "+gifts};
  const markup=Object.entries(tags).map(([key,value])=>{
    const safe=String(value).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
    return '<meta '+(key.startsWith("og:")?"property":"name")+'="'+key+'" content="'+safe+'">';
  }).join("");
  return html.replace(/<head>|<meta charset="utf-8">/i,m=>m+markup);
}
