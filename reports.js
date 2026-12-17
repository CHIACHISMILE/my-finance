/* Pure report calculations. All amounts are integer TWD. */
(function(root){'use strict';
const liquid=a=>!!a&&!['credit','loan'].includes(a.type)&&(typeof a.cashBalance==='boolean'?a.cashBalance:['bank','cash'].includes(a.type));
const exempt=id=>id==='m41_staff'||/^m41_n_/.test(id);
function flow(t,accounts){if(exempt(t.account))return {in:0,out:0,category:t.category};const a=accounts.find(x=>x.id===t.account),b=accounts.find(x=>x.id===t.to);if(!a)return {in:0,out:0,category:t.category};const from=!!liquid(a),to=!!liquid(b);let i=0,o=0,c=t.category;if(t.type==='income'||t.type==='refund'){if(from)i=t.amount;}else if(t.type==='expense'){if(from)o=t.amount;}else if(t.type==='transfer'&&b){if(from&&!to){o=t.amount;c=b.type==='investment'?'投資':b.type==='credit'?'信用卡還款':b.type==='loan'?'貸款還款':'其他資產轉入';}else if(!from&&to){i=t.amount;c=a.type==='investment'?'投資提領':a.type==='loan'?'借款':a.type==='credit'?'信用卡預借':'其他資產提領';}}return {in:i,out:o,category:c};}
function summarize(rows,accounts){return rows.reduce((s,t)=>{const f=flow(t,accounts);s.in+=f.in;s.out+=f.out;return s;},{in:0,out:0});}
function rangeFilter(rows,range){return rows.filter(t=>(!range.from||t.date>=range.from)&&(!range.to||t.date<=range.to));}
function investment(rows,accounts,balances,date){const inv=accounts.filter(a=>a.type==='investment'&&a.openDate<=date),ids=new Set(inv.map(a=>a.id));let deposit=0,withdraw=0,opening=inv.reduce((n,a)=>n+a.opening,0),adjust=0;for(const t of rows){if(t.date>date)continue;if(t.type==='transfer'){if(ids.has(t.to)&&!ids.has(t.account))deposit+=t.amount;if(ids.has(t.account)&&!ids.has(t.to))withdraw+=t.amount;}if(t.type==='adjust'&&ids.has(t.account))adjust+=t.amount;}const value=inv.reduce((n,a)=>n+(balances[a.id]||0),0);return {value,opening,deposit,withdraw,adjust,change:value-opening-deposit+withdraw};}
// Cash position uses the same dated account balances as net worth.
function cashPosition(accounts,balances){return accounts.reduce((n,a)=>n+(liquid(a)?(balances[a.id]||0):0),0);}
function cashPeriod(rows,accounts,range,today,balanceAt){
 const end=range.to&&range.to<today?range.to:today;
 const from=range.from||'';
 const previous=from?new Date(Date.parse(from+'T00:00:00Z')-86400000).toISOString().slice(0,10):'';
 const opening=from?cashPosition(accounts,balanceAt(previous)):0;
 const selected=rangeFilter(rows,{from,to:end});
 const f=summarize(selected,accounts),ids=new Set(accounts.filter(liquid).map(a=>a.id));
 const initial=accounts.filter(a=>ids.has(a.id)&&a.openDate<=end&&(!from||a.openDate>=from)).reduce((n,a)=>n+a.opening,0);
 const adjustment=selected.filter(t=>t.type==='adjust'&&ids.has(t.account)).reduce((n,t)=>n+t.amount,0);
 const closing=cashPosition(accounts,balanceAt(end));
 return {opening,initial,adjustment,closing,in:f.in,out:f.out,net:f.in-f.out,end,other:closing-opening-initial-adjustment-f.in+f.out};
}
function displayBalance(f,mode){return mode==='all'?f.closing:f.net;}
function consumption(rows){return rows.reduce((s,t)=>{if(t.type==='expense'){s.gross+=t.amount;s.net+=t.amount;}if(t.type==='refund'){s.refunds+=t.amount;s.net-=t.amount;}return s;},{gross:0,refunds:0,net:0});}
function cashRing(balance,out){if(balance<0){const gap=-balance,covered=Math.max(0,out-gap),total=covered+gap;return {base:'#e8b7b0',part:'#f1d3b4',percent:total?covered/total*100:0,deficit:true,empty:false};}const total=balance+out;return {base:'#b7d5ec',part:'#f1d3b4',percent:total?Math.max(0,Math.min(100,out/total*100)):0,deficit:false,empty:total===0};}
// Spending budget is separate from bank cash flow. Refunds reduce spending.
function budgetFlow(t,accounts){
 const a=accounts.find(x=>x.id===t.account),b=accounts.find(x=>x.id===t.to);let i=0,o=0,c=t.category;
 if(!a)return {in:i,out:o,category:c};
 if(t.type==='expense')o=t.amount;
 else if(t.type==='refund')o=-t.amount;
 else if(t.type==='income'){if(liquid(a)||a.type==='credit')i=t.amount;}
 else if(t.type==='transfer'&&b&&a.id!==b.id){
  if(b.type==='credit'||['credit','loan'].includes(a.type)&&liquid(b)){/* card settlement / cash advance: no second charge */}
  else if(b.type==='investment'&&a.type!=='investment'&&(liquid(a)||a.type==='credit'||a.type==='loan')){o=t.amount;c='投資';}
  else if(liquid(a)&&!liquid(b)){o=t.amount;c=b.type==='loan'?'貸款還款':'其他資產轉入';}
  else if(!liquid(a)&&liquid(b)){/* Returning existing assets is not newly earned monthly income. */c=a.type==='investment'?'投資提領':a.type==='loan'?'借款':'其他資產提領';}
 }
 return {in:i,out:o,category:c};
}
function budgetSummary(rows,accounts){return rows.reduce((s,t)=>{const f=budgetFlow(t,accounts);s.in+=f.in;s.out+=f.out;return s;},{in:0,out:0});}
function creditDebt(accounts,balances){return accounts.reduce((n,a)=>n+(a.type==='credit'?Math.max(0,-(balances[a.id]||0)):0),0);}
// Reserve identifiable cash borrowing; existing loan opening balances alone cannot identify borrowed cash.
function loanReserve(rows,accounts,date,balances){
 const byId=new Map(accounts.map(a=>[a.id,a])), reserve=new Map();
 const ordered=rows.filter(t=>t.date<=date).slice().sort((a,b)=>a.date.localeCompare(b.date)||(a.createdAt||0)-(b.createdAt||0)||String(a.id||'').localeCompare(String(b.id||'')));
 for(const t of ordered){if(t.type!=='transfer')continue;const a=byId.get(t.account),b=byId.get(t.to);if(!a||!b)continue;
  if(a.type==='loan'&&(liquid(b)||b.type==='credit'))reserve.set(a.id,(reserve.get(a.id)||0)+t.amount);
  if(b.type==='loan'){const released=Math.min(t.amount,reserve.get(b.id)||0);reserve.set(b.id,(reserve.get(b.id)||0)-released);if(a.type==='loan'&&a.id!==b.id)reserve.set(a.id,(reserve.get(a.id)||0)+released);}
 }
 return [...reserve].reduce((n,[id,v])=>n+Math.min(v,Math.max(0,-(balances[id]||0))),0);
}
function availablePosition(accounts,balances,rows=[],date='9999-12-31'){return cashPosition(accounts,balances)-creditDebt(accounts,balances)-loanReserve(rows,accounts,date,balances);}
function budgetPeriod(rows,accounts,range,today,balanceAt){
 const cash=cashPeriod(rows,accounts,range,today,balanceAt),selected=rangeFilter(rows,{from:range.from,to:cash.end}),f=budgetSummary(selected,accounts),b=balanceAt(cash.end),debt=creditDebt(accounts,b),reserve=loanReserve(rows,accounts,cash.end,b);
 const previous=range.from?new Date(Date.parse(range.from+'T00:00:00Z')-86400000).toISOString().slice(0,10):'';
 const opening=previous?availablePosition(accounts,balanceAt(previous),rows,previous):0;
 const closing=availablePosition(accounts,b,rows,cash.end),earned=selected.filter(t=>t.type==='income').reduce((n,t)=>n+budgetFlow(t,accounts).in,0);
 const noncash=selected.reduce((n,t)=>n+(exempt(t.account)?budgetFlow(t,accounts).out:0),0),paid=f.out-noncash;return {...cash,...f,paid,noncash,available:true,opening,earned,returned:f.in-earned,net:f.in-paid,cashClosing:cash.closing,creditDebt:debt,loanReserve:reserve,closing,other:closing-opening-f.in+paid};
}
// Statement dates are a suggested selection, not bank posting dates. Only confirmed missing charges become a draft.
function cardCheck(rows,account,from,to,today,statement,recordedOverride=null){
 if(!account||account.type!=='credit'||account.archived||!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to)||from>to||to>today||from<account.openDate)throw Error('請確認信用卡與帳單期間');
 if(!Number.isSafeInteger(statement)||statement<0)throw Error('請輸入有效的帳單金額');
 const net=rs=>rs.reduce((n,t)=>n+(t.type==='expense'?t.amount:t.type==='refund'?-t.amount:0),0);
 const card=rows.filter(t=>t.account===account.id&&t.date<=today),matched=net(rangeFilter(card,{from,to})),later=net(card.filter(t=>t.date>to));
 const recorded=recordedOverride===null?matched:recordedOverride;
 if(!Number.isSafeInteger(recorded))throw Error('請輸入有效的同期已記錄金額');
 const marker='帳單補登 '+to,duplicate=card.some(t=>t.type==='expense'&&t.note===marker);
 return {matched,recorded,later,difference:statement-recorded,marker,duplicate};
}
function budgetRing(balance,out,income){if(out<0||income<0)return {base:'#b7d5ec',part:'#f1d3b4',percent:0,deficit:balance<0,empty:false};return cashRing(balance,out);}
function trend(rows,accounts,first,end,unit,all,balanceAt,mode="cash"){if(first>end)return [];const bucket=d=>unit==='day'?d:unit==='month'?d.slice(0,7):d.slice(0,4),map=new Map();for(const t of rows){if(t.date<first||t.date>end)continue;const k=bucket(t.date),f=(mode==='budget'?budgetFlow:flow)(t,accounts),b=map.get(k)||{in:0,out:0};b.in+=f.in;b.out-=f.out;map.set(k,b)}const out=[];let d=new Date(first+'T00:00:00Z'),acc=0;while(d.toISOString().slice(0,10)<=end){const key=bucket(d.toISOString().slice(0,10)),next=new Date(d);if(unit==='day')next.setUTCDate(next.getUTCDate()+1);else if(unit==='month'){next.setUTCDate(1);next.setUTCMonth(next.getUTCMonth()+1)}else{next.setUTCMonth(0,1);next.setUTCFullYear(next.getUTCFullYear()+1)}const close=new Date(next-86400000).toISOString().slice(0,10),b=map.get(key)||{in:0,out:0},net=b.in+b.out;acc+=net;out.push({key,...b,net,acc:all?(mode==='budget'?availablePosition(accounts,balanceAt(close<end?close:end),rows,close<end?close:end):cashPosition(accounts,balanceAt(close<end?close:end))):acc});d=next;}return out;}
root.MFReports={exempt,loanReserve,cardCheck,budgetFlow,budgetSummary,creditDebt,availablePosition,budgetPeriod,budgetRing,trend,flow,summarize,rangeFilter,investment,liquid,cashPosition,cashPeriod,cashRing,displayBalance,consumption};if(typeof module!=='undefined')module.exports=root.MFReports;
})(globalThis);
