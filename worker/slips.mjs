// User-selected records are never evidence of settlement. Keep them out of payment_receipts.
export async function slips(db,body){
  const reply=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
  const fail=(code=400)=>reply({},code);
  const sql=(q,...args)=>db.prepare(q).bind(...args);
  const {op,id,provider,amount,tx,occurred}=body;
  const page=body.page??0;
  if(!Number.isSafeInteger(page)||page<0||page>100000)return fail();
  if(op==="add"){
    const label=typeof body.label==="string"?body.label.trim():"";
    if(!["bkash","nagad"].includes(provider)||!/^([A-Za-z][A-Za-z0-9 ._-]{1,39}|[+]?[0-9]{3,16})$/.test(label))return fail();
    const res=await sql("INSERT OR IGNORE INTO slip_senders(id,provider,label) VALUES(?,?,?)",crypto.randomUUID(),provider,label).run();
    if(!res.meta.changes)return fail(409);
  }else if(op!=="list"){
    if(typeof id!=="string"||!/^[a-f0-9-]{36}$/.test(id))return fail();
    if(op==="remove")await sql("DELETE FROM slip_senders WHERE id=?",id).run();
    else if(op==="toggle")await sql("UPDATE slip_senders SET active=1-active WHERE id=?",id).run();
    else if(op==="import"){
      if(typeof tx!=="string"||!/^[A-Z0-9]{6,32}$/.test(tx)||!Number.isSafeInteger(amount)||amount<1||amount>25000||
        !Number.isSafeInteger(occurred)||occurred<946684800||occurred>Math.floor(Date.now()/1000)+30)return fail();
      const res=await sql(`INSERT OR IGNORE INTO manual_slips(provider,tx,amount,occurred,label)
        SELECT provider,?,?,?,label FROM slip_senders WHERE id=? AND active=1`,tx,amount,occurred,id).run();
      if(!res.meta.changes)return fail(409);
    }else return fail();
  }
  const senders=(await db.prepare("SELECT * FROM slip_senders ORDER BY provider,label").all()).results;
  const rows=(await sql(`SELECT s.*,
    (SELECT count(*) FROM payment_orders o WHERE o.provider=s.provider AND o.tx=s.tx AND o.amount=s.amount AND s.occurred BETWEEN o.created AND o.created+3600) AS matches,
    EXISTS(SELECT 1 FROM payment_orders o WHERE o.provider=s.provider AND o.tx=s.tx AND o.paid IS NOT NULL) AS used
    FROM manual_slips s ORDER BY added DESC, rowid DESC LIMIT 21 OFFSET ?`,page*20).all()).results;
  return reply({senders,rows:rows.slice(0,20),more:rows.length>20});
}
