/* Derive recommendations from actual transactions, never a separate write counter. */
(function(root){
 const normalize=s=>String(s??'').trim().replace(/\s+/g,' ').toLocaleLowerCase();
 const newer=(a,b)=>String(b.date).localeCompare(String(a.date))||(Number(b.createdAt)||0)-(Number(a.createdAt)||0)||String(a.id).localeCompare(String(b.id));
 function rank(rows,accounts,{type,category,actor=null,date,limit=6}={}){
  if(!['expense','income','refund','transfer'].includes(type))return [];
  const active=new Map(accounts.filter(a=>!a.archived).map(a=>[a.id,a])), seen=new Set(), groups=new Map();
  for(const t of [...rows].sort(newer)){
   if(!t.id||seen.has(t.id))continue;seen.add(t.id);
   if(/^帳單補登 \d{4}-\d{2}-\d{2}$/.test(String(t.note||''))||t.type!==type||t.category!==category||(actor!==null&&t.createdBy!==actor)||!Number.isSafeInteger(t.amount)||t.amount<=0)continue;
   const a=active.get(t.account),b=active.get(t.to);
   if(!a||(date&&a.openDate>date)||(type==='transfer'&&(!b||b.id===a.id||(date&&b.openDate>date))))continue;
   const k=JSON.stringify([normalize(t.note),...(type==='transfer'?[t.account,t.to]:[])]);
   const g=groups.get(k);if(g)g.count++;else groups.set(k,{record:t,count:1});
  }
  return [...groups.values()].sort((a,b)=>b.count-a.count||newer(a.record,b.record)).slice(0,limit);
 }
 const api={rank,normalize};if(typeof module!=='undefined')module.exports=api;else root.MFRecommendations=api;
})(globalThis);
