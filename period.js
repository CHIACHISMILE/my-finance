/* Device-local calendar state; no UTC month arithmetic or persistent old period. */
(function(root){
 const monthOf=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
 const current=(date)=>({rangeMode:'month',month:date.slice(0,7),rangeYear:date.slice(0,4),rangeHalf:Number(date.slice(5,7))<=6?1:2,rangeFrom:date.slice(0,7)+'-01',rangeTo:date});
 function tracker(initial){let last=initial.slice(0,7),pending=false;return {check(date,home){const now=date.slice(0,7);if(now!==last){last=now;pending=true}if(home&&pending){pending=false;return current(date)}return null}}}
 const api={monthOf,current,tracker};if(typeof module!=='undefined')module.exports=api;else root.MFPeriod=api;
})(globalThis);
