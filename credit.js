/* Full statement settlement. No bank integration; date membership is an estimate. */
(function(root){'use strict';
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const iso=d=>d.toISOString().slice(0,10);
function dayIn(y,m,day){return iso(new Date(Date.UTC(y,m,Math.min(day,new Date(Date.UTC(y,m+1,0)).getUTCDate()))));}
function shift(d,n){return iso(new Date(Date.parse(d+'T00:00:00Z')+86400000*n));}
function cycle(payment,close,due,opening){if(!validDate(payment)||!validDate(opening)||![close,due].every(v=>Number.isInteger(v)&&v>=1&&v<=31))throw Error('請先設定有效的結帳日及繳款日');const y=+payment.slice(0,4),m=+payment.slice(5,7)-1;let choices=[];for(let j=-3;j<=0;j++){const to=dayIn(y,m+j,close),end=dayIn(y,m+j+(due<=close?1:0),due);if(to<=payment)choices.push({to,due:end,from:shift(dayIn(y,m+j-1,close),1)});}const selected=choices.sort((a,b)=>Math.abs(Date.parse(a.due)-Date.parse(payment))-Math.abs(Date.parse(b.due)-Date.parse(payment))||b.to.localeCompare(a.to))[0];return {...selected,from:selected.from<opening?opening:selected.from};}
const marker=(from,to)=>`信用卡繳款 [帳單 ${from}~${to}]`;
const parse=t=>t.type==='transfer'&&/^creditpay-/.test(t.id||'')? /^信用卡繳款 \[帳單 (\d{4}-\d{2}-\d{2})~(\d{4}-\d{2}-\d{2})\]$/.exec(t.note||''):null;
const paired=t=>/^creditpay-/.test(t.id||'')||/^creditgap-/.test(t.id||'');
function plan(rows,accounts,x,today){const {card,bank,from,to,date,amount}=x,a=accounts.find(v=>v.id===card),b=accounts.find(v=>v.id===bank);if(!a||a.type!=='credit'||a.archived||!b||b.archived||!root.MFReports.liquid(b)||card===bank)throw Error('請選擇有效的信用卡與扣款帳戶');if(![from,to,date,today].every(validDate)||from>to||to>date||date>today||from<a.openDate||date<b.openDate)throw Error('請確認帳單期間及扣款日期');if(!Number.isSafeInteger(amount)||amount<=0||amount>100000000000)throw Error('請輸入有效全額繳款金額');const cardRows=rows.filter(t=>t.account===card||t.to===card);const net=rs=>rs.reduce((n,t)=>n+(t.type==='expense'?t.amount:t.type==='refund'?-t.amount:0),0);const selected=cardRows.filter(t=>t.account===card&&t.date>=from&&t.date<=to);const matched=net(selected),later=net(cardRows.filter(t=>t.account===card&&t.date>to&&t.date<=today));const difference=amount-matched;const reasons=[];for(const t of cardRows){const p=parse(t);if(p&&p[1]<=to&&p[2]>=from)reasons.push('此期間與已完成對帳的帳單重疊');else if(t.type==='transfer'&&t.to===card&&!p&&t.date>=to&&t.date<=date)reasons.push('已有未連結的信用卡繳款，請使用既有帳單對帳，避免重複扣款');}if(selected.some(t=>paired(t)))reasons.push('此期間已有自動補登，請先核對原紀錄');if(difference>0&&selected.some(t=>/^帳單補登 \d{4}-\d{2}-\d{2}$/.test(t.note||'')))reasons.push('已有舊版差額補登，請先核對或修正原紀錄');if(difference<0)reasons.push('已記帳金額大於扣款，請核對部分繳款、退款及入帳期');return {matched,later,difference,reasons:[...new Set(reasons)],marker:marker(from,to),fingerprint:JSON.stringify(cardRows.map(t=>[t.id,t.rev||0,t.type,t.amount,t.date,t.account,t.to,t.note]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))))};}
root.MFCredit={cycle,plan,paired,parse,marker,validDate};if(typeof module!=='undefined')module.exports=root.MFCredit;
})(globalThis);

// Card reservations are a view of actual card movements, never a second expense.
(function(root){
 const C=root.MFCredit, day=C.validDate, id=s=>typeof s==='string'&&/^[-_a-zA-Z0-9]{1,128}$/.test(s);
 const num=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000000000;
 const weekday=n=>Number.isInteger(n)&&n>=1&&n<=31;
 const empty=()=>({rev:0,history:[]});
 function valid(s){
  if(!s||!Number.isSafeInteger(s.rev)||s.rev<0||!Array.isArray(s.history)||s.history.length>1200)return false;
  const last=new Map(),keys=new Set();
  return s.history.every(h=>{
   if(!h||!id(h.card)||!id(h.bank)||!id(h.id)||keys.has(h.id)||!day(h.to)||!day(h.from)||!day(h.date)||h.from>h.to||h.date<h.to||(last.get(h.card)||'')>=h.from||!num(h.paid)||!num(h.expected)||!weekday(h.close)||!weekday(h.due)||!Array.isArray(h.hold)||!h.hold.every(id)||!Array.isArray(h.items)||!h.items.every(id)||!['exact','refund','fee','missing','partial'].includes(h.reason)||!Number.isSafeInteger(h.delta)||h.delta!==(h.reason==='partial'?0:h.paid-h.expected)||!Number.isSafeInteger(h.next))return false;
   keys.add(h.id);last.set(h.card,h.to);return true;
  });
 }
 function cycleAt(to,close,due,opening){
  if(!day(to)||!day(opening)||!weekday(close)||!weekday(due))throw Error('請輸入每月 1 至 31 日');
  const y=+to.slice(0,4),m=+to.slice(5,7)-1;
  const fmt=(m,d)=>new Date(Date.UTC(y,m,Math.min(d,new Date(Date.UTC(y,m+1,0)).getUTCDate()))).toISOString().slice(0,10);
  const end=fmt(m,close)<=to?m:m-1;
  const start=new Date(Date.parse(fmt(end-1,close))+86400000).toISOString().slice(0,10);
  return {from:start<opening?opening:start,to:fmt(end,close),due:fmt(end+(due<=close?1:0),due)};
 }
 const change=(t,card)=>t.account===card?(['expense','transfer'].includes(t.type)?t.amount:-t.amount):t.type==='transfer'&&t.to===card?-t.amount:0;
 const rowsFor=(tx,card,now)=>tx.filter(t=>t.date<=now&&(t.account===card||t.to===card));
 const signature=(tx,card,now)=>JSON.stringify(rowsFor(tx,card,now).map(t=>[t.id,t.rev,t.date,t.type,t.account,t.to,t.amount,t.category,t.note]).sort((a,b)=>a[0].localeCompare(b[0])));
 const payId=h=>'rsp-'+h.id,gapId=h=>'rsg-'+h.id;
 function inspect(tx,a,state,to,now,hold=[],apply=[]){
  if(!a||a.type!=='credit'||a.archived||!day(to)||!day(now)||to>now||to<a.openDate)throw Error('結帳日須介於建卡日與今天之間');
  const rows=rowsFor(tx,a.id,now),history=state.history.filter(h=>h.card===a.id);
  const legacy=rows.filter(t=>t.to===a.id&&C.parse(t)),last=history[history.length-1];
  const through=legacy.reduce((d,t)=>C.parse(t)[2]>d?C.parse(t)[2]:d,last?.to||'');
  const prev=new Set(last?.hold||[]),delayed=new Set(hold);
  const used=new Set(history.flatMap(h=>h.items)),credited=new Set(apply);
  const credits=rows.filter(t=>!used.has(t.id)&&t.account===a.id&&t.type==='refund'&&t.date>to&&!/^rsg-/.test(t.id));
  if(apply.some(k=>!credits.some(t=>t.id===k)))throw Error('刷退已被核對，請重新開啟');
  const candidates=rows.filter(t=>!used.has(t.id)&&t.date<=to&&(t.date>through||prev.has(t.id))&&t.account===a.id&&['expense','refund'].includes(t.type)&&!C.paired(t)&&!/^rsg-/.test(t.id));
  if(hold.some(k=>!candidates.some(t=>t.id===k)))throw Error('交易已變更，請重開結算');
  const paidBefore=rows.filter(t=>t.type==='transfer'&&t.to===a.id&&!C.parse(t)&&!/^rsp-/.test(t.id)&&t.date>=to);
  // The unbilled opening balance is reserved until the first subsequent statement.
  let debt=-a.opening,future=a.profile42?.first===to?(a.profile42.later||0):0;
  const later=[];
  for(const t of rows){
   const v=change(t,a.id);debt+=v;
   // All actual payments reduce debt. A transfer back to this card is not a purchase.
   if((t.date>to&&!used.has(t.id)&&!credited.has(t.id)&&t.account===a.id&&!/^rsg-/.test(t.id))||delayed.has(t.id)){future+=v;later.push(t)}
  }
  if(through===to&&last?.to===to){for(const t of candidates)if(prev.has(t.id)&&!later.includes(t))later.push(t)}
  const current=debt-future,expected=Math.max(0,current);
  const next=future+Math.min(0,current);
  return {through,closed:through>=to,debt,current,expected,next,later,candidates,paidBefore,credits,
   matched:candidates.filter(t=>!delayed.has(t.id)).concat(credits.filter(t=>credited.has(t.id))),signature:signature(tx,a.id,now)};
 }
 function decide(p,paid,reason){
  if(p.closed)throw Error('這一期已結算，請檢查歷史紀錄');
  if(!num(paid)||!num(p.expected))throw Error('請填寫有效的實際扣款整數');
  let delta=paid-p.expected;
  if(delta===0)reason='exact';
  else if(delta>0&&!['fee','missing'].includes(reason))throw Error('請確認差額確實是漏記消費或手續費');
  else if(delta<0&&!['refund','partial'].includes(reason))throw Error('請指定刷退、部分繳款，或將延遲入帳的項目移至下期');
  if(reason==='partial'&&paid===0)throw Error('部分繳款須大於零');
  if(reason==='partial')delta=0;
  return {paid,expected:p.expected,reason,delta,next:p.debt+delta-paid};
 }
 root.MFReserve={empty,valid,cycleAt,inspect,decide,payId,gapId,signature,change};
 C.reserve=root.MFReserve;
})(globalThis);
