export function ask(message:string){
  return new Promise<boolean>(resolve=>{
    const modal=document.createElement("dialog"), title=document.createElement("p");
    const lang=document.documentElement.lang.slice(0,2);
    title.textContent=message;
    modal.setAttribute("aria-label",message);
    modal.append(title);
    for(const [value,label] of (lang==="bn"?["বাতিল","নিশ্চিত করুন"]:lang==="ar"?["إلغاء","تأكيد"]:["Cancel","Confirm"]).entries()){
      const btn=document.createElement("button");
      btn.type="button"; btn.textContent=label;
      if(!value)btn.className="plain";
      btn.onclick=()=>modal.close(String(value));
      modal.append(btn);
    }
    modal.onclose=()=>{modal.remove();resolve(modal.returnValue==="1")};
    document.body.append(modal);modal.showModal();
  });
}
