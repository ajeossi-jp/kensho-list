(function(){
var list=document.getElementById('list'),items=[].slice.call(list.children),state={sort:'closes',onlyfree:false,simple:false};
function apply(){
  var sorted=items.slice().sort(function(a,b){
    if(state.sort==='free'&&a.dataset.free!==b.dataset.free){return a.dataset.free==='1'?-1:1}
    return a.dataset.closes<b.dataset.closes?-1:a.dataset.closes>b.dataset.closes?1:0});
  var shown=0;sorted.forEach(function(li){
    var hide=(state.onlyfree&&li.dataset.free!=='1')||(state.simple&&li.dataset.simple!=='1');
    li.hidden=hide;if(!hide)shown++;list.appendChild(li)});
  document.getElementById('count').textContent=shown;
  document.getElementById('none').hidden=shown>0}
document.querySelectorAll('[data-act]').forEach(function(b){b.addEventListener('click',function(){
  var a=b.dataset.act;
  if(a==='closes'||a==='free'){state.sort=a;document.querySelectorAll('[data-act=closes],[data-act=free]').forEach(function(x){x.setAttribute('aria-pressed',x===b)})}
  else{state[a]=!state[a];b.setAttribute('aria-pressed',state[a])}
  apply()})});
apply()})();