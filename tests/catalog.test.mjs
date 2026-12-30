import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
const sql=readFileSync(new URL('../drizzle/0020_catalog.sql',import.meta.url),'utf8');
for(const scenario of ['match','changed title','new revision','extra live','wrong price']){
 test('catalog cleanup · '+scenario,()=>{
 const db=new DatabaseSync(':memory:');
 const id='tfb9e6856d4d443a1',title='অ্যানিভার্সারি সারপ্রাইজ';
 const templates=[{id,title,live:true},...[title,title,title,title,'নতুন গিফট','Heart Tree Birthday'].map((title,i)=>({id:'t'+i,title,live:false}))];
 if(scenario==='changed title')templates[1].title='Different';
 if(scenario==='extra live')templates[2].live=true;
 const payment={prices:{[id]:scenario==='wrong price'?199:299,t2:111,6:600}};
 const source=JSON.stringify({templates,payment});
 db.exec('CREATE TABLE shop_settings(id INTEGER PRIMARY KEY,version INTEGER,value TEXT)');
 db.prepare('INSERT INTO shop_settings VALUES(1,?,?)').run(scenario==='new revision'?38:37,source);
 db.exec(sql);db.exec(sql);
 const row=db.prepare('select * from shop_settings').get();
 if(scenario==='match'){
 assert.equal(row.version,38);
 assert.equal(db.prepare('select value from catalog_backup_0020').get().value,source);
 assert.deepEqual(JSON.parse(row.value),{templates:[templates[0]],payment:{prices:{[id]:299,6:600}}});
 }else assert.equal(row.value,source);
 db.close();
 });
}
