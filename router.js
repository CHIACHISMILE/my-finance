/* MyFinance navigation: in-memory route stack, no financial data or persistence. */
(function(root){
  function create(){let stack=[],active=null;return {
    reset(page){stack=[];active=page},
    observe(page){if(active!==page){stack=[];active=page}},
    go(from,to,scroll=0){this.observe(from);if(from===to)return null;if(to==='home'){this.reset(to);return 0}const i=stack.map(x=>x.page).lastIndexOf(to);if(i>=0){const pos=stack[i].scroll;stack=stack.slice(0,i);active=to;return pos}stack.push({page:from,scroll});active=to;return 0},
    back(from,fallback='home'){this.observe(from);const p=stack.pop()||{page:fallback,scroll:0};active=p.page;return p},
    replace(from,to){this.observe(from);if(stack[stack.length-1]?.page===to){const p=stack.pop();active=to;return p.scroll}active=to;return 0},
    depth(){return stack.length}
  }}
  function swipe(start,end){const dx=end.x-start.x,dy=end.y-start.y;return Math.abs(dx)>=65&&Math.abs(dx)>Math.abs(dy)*1.6?Math.sign(dx):0}
  const api={create,swipe};if(typeof module==='object'&&module.exports)module.exports=api;else root.MFNav=api;
})(globalThis);
