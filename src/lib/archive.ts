import type {Template} from "@/app/[locale]/shop";
let last:{id:string,result:Promise<Template>}|undefined;
export function archive(id:string){
  if(last?.id===id)return last.result;
  const result=readArchive(id);
  last={id,result};
  const clear=()=>{if(last?.result===result)last=undefined};
  result.then(clear,clear);
  return result;
}
async function readArchive(id:string){
  if(!/^[a-f0-9]{64}$/.test(id))throw Error();
  const res=await fetch("/api/shop?archive="+id,{cache:"no-store"});
  if(!res.ok)throw Error();
  const {zip}=await res.json();
  if(typeof zip!=="string"||zip.length>11184812)throw Error();
  const bytes=Uint8Array.from(atob(zip),c=>c.charCodeAt(0));
  const {unpack}=await import("./templateZip");
  return unpack(new File([bytes],"gift.zip"),[]);
}
