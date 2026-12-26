// ================== ИНВЕНТАРЬ ==================
const inv={hot:new Array(9).fill(null),main:new Array(27).fill(null)};
let craft=[],craftSize=0,uiMode=null,cursorItem=null,currentRecipe=null;
let dragActive=false,dragBtn=0,visited=[];
function addToInventory(id,count){
const slots=[inv.hot,inv.main];const mx=maxStack(id);
for(const arr of slots){for(const s of arr){if(s&&s.id===id&&s.count<mx){const mv=Math.min(mx-s.count,count);s.count+=mv;count-=mv;if(!count){renderAll();return;}}}}
for(const arr of slots){for(let i=0;i<arr.length;i++){if(!arr[i]){const mv=Math.min(mx,count);arr[i]={id:id,count:mv};count-=mv;if(!count){renderAll();return;}}}}
renderAll();}
function heldItem(){return inv.hot[hotSel];}
function getSlot(a,i){if(a==='hot')return inv.hot[i];if(a==='main')return inv.main[i];if(a==='craft')return craft[i];return null;}
function setSlot(a,i,v){if(a==='hot')inv.hot[i]=v;else if(a==='main')inv.main[i]=v;else if(a==='craft')craft[i]=v;}
function matchRecipe(){let minx=9,miny=9,maxx=-1,maxy=-1;
for(let y=0;y<craftSize;y++)for(let x=0;x<craftSize;x++){if(craft[y*craftSize+x]){minx=Math.min(minx,x);miny=Math.min(miny,y);maxx=Math.max(maxx,x);maxy=Math.max(maxy,y);}}
if(maxx<0)return null;const w=maxx-minx+1,h=maxy-miny+1;
for(const r of RECIPES){const ph=r.p.length;let pw=0;for(const row of r.p)pw=Math.max(pw,row.length);
if(pw!==w||ph!==h)continue;let ok=true;
for(let y=0;y<h&&ok;y++)for(let x=0;x<w&&ok;x++){const want=(r.p[y]||[])[x]||null;const have=craft[(y+miny)*craftSize+(x+minx)];
if((want===null)!==(have===null))ok=false;else if(want&&have.id!==want)ok=false;}
if(ok)return r;}
return null;}
function craftOnce(){const r=currentRecipe;if(!r){sfx('craftFail');return;}
if(cursorItem){if(cursorItem.id!==r.o||cursorItem.count+r.c>maxStack(r.o)){sfx('craftFail');return;}}
for(let i=0;i<craft.length;i++){const c=craft[i];if(c){c.count--;if(c.count<=0)craft[i]=null;}}
if(cursorItem)cursorItem.count+=r.c;else cursorItem={id:r.o,count:r.c};
sfx('craft');renderAll();}
function slotDown(a,i,btn){
if(uiMode==='craftResultSlot'&&a==='result'){craftOnce();return;}
if(a==='result'){craftOnce();return;}
if(a==='armor'||a==='hand')return;
const s=getSlot(a,i);const mx=id=>maxStack(id);
if(btn===0){
if(!cursorItem){if(s){cursorItem={id:s.id,count:s.count};setSlot(a,i,null);dragBtn=0;dragActive=true;visited=[[a,i]];}}
else{if(!s){setSlot(a,i,cursorItem);cursorItem=null;}
else if(s.id===cursorItem.id){const cap=mx(s.id)-s.count;const mv=Math.min(cap,cursorItem.count);s.count+=mv;cursorItem.count-=mv;if(cursorItem.count<=0)cursorItem=null;}
else{setSlot(a,i,{id:cursorItem.id,count:cursorItem.count});cursorItem={id:s.id,count:s.count};}
dragActive=false;}}
else if(btn===2){
if(!cursorItem){if(s){const take=Math.ceil(s.count/2);cursorItem={id:s.id,count:take};s.count-=take;if(s.count<=0)setSlot(a,i,null);}}
else{if(!s){setSlot(a,i,{id:cursorItem.id,count:1});cursorItem.count--;}
else if(s.id===cursorItem.id&&s.count<mx(s.id)){s.count++;cursorItem.count--;}
if(cursorItem&&cursorItem.count<=0)cursorItem=null;
dragBtn=2;dragActive=true;visited=[];}}
renderAll();}
function distribute(){if(dragBtn!==0||!cursorItem)return;const total=cursorItem.count;const n=visited.length;if(n<2)return;
const per=Math.floor(total/n);let rem=total;
for(const v of visited){const s=getSlot(v[0],v[1]);let cap=64;if(s){if(s.id!==cursorItem.id)continue;cap=64-s.count;}if(per<1)break;const give=Math.min(per,cap);if(give<1)continue;
if(s)s.count+=give;else setSlot(v[0],v[1],{id:cursorItem.id,count:give});rem-=give;}
cursorItem.count=rem;if(rem<=0)cursorItem=null;renderAll();}
function dragEnter(a,i){if(!dragActive||a==='armor'||a==='hand'||a==='result')return;
if(dragBtn===0){if(!cursorItem)return;const s=getSlot(a,i);
if(!s||(s.id===cursorItem.id&&s.count<64)){if(!visited.some(v=>v[0]===a&&v[1]===i)){visited.push([a,i]);distribute();}}}
else if(dragBtn===2){if(!cursorItem)return;const s=getSlot(a,i);
if(!s){setSlot(a,i,{id:cursorItem.id,count:1});cursorItem.count--;}
else if(s.id===cursorItem.id&&s.count<maxStack(s.id)){s.count++;cursorItem.count--;}
if(cursorItem&&cursorItem.count<=0)cursorItem=null;renderAll();}}
function closeUI(){if(!uiMode)return;for(let i=0;i<craft.length;i++){if(craft[i]){addToInventory(craft[i].id,craft[i].count);craft[i]=null;}}
if(cursorItem){addToInventory(cursorItem.id,cursorItem.count);cursorItem=null;}
uiMode=null;document.getElementById('panel').style.display='none';document.getElementById('cursorItem').style.display='none';renderAll();
if(!player.dead)lockPointer();}
function openUI(mode){if(uiMode)return;uiMode=mode;
if(mode==='inv'){craftSize=2;craft=new Array(4).fill(null);}
else{craftSize=3;craft=new Array(9).fill(null);}
buildPanel();document.getElementById('panel').style.display='block';document.exitPointerLock();renderAll();}
function buildPanel(){const p=document.getElementById('panel');let html='';
html+='<h3>'+(uiMode==='inv'?'Инвентарь':'Верстак')+'</h3>';
if(uiMode==='inv'){
html+='<div style="display:flex;gap:24px;align-items:flex-start">';
html+='<div><div class="sectionLbl">Броня (пока недоступна)</div><div class="grid" style="grid-template-columns:repeat(1,46px)">';
for(let i=0;i<4;i++)html+='<div class="slot dis"></div>';
html+='</div></div>';
html+='<div><div class="sectionLbl">Левая и правая рука (пока недоступны)</div><div class="grid" style="grid-template-columns:repeat(2,46px)">';
for(let i=0;i<2;i++)html+='<div class="slot dis"></div>';
html+='</div></div>';
html+='<div class="craftRow"><div class="grid" style="grid-template-columns:repeat(2,46px)">';
for(let i=0;i<4;i++)html+='<div class="slot" data-a="craft" data-i="'+i+'"></div>';
html+='</div><div class="arrow">➜</div><div class="grid" style="grid-template-columns:46px"><div class="slot" data-a="result"></div></div></div>';
html+='</div>';}
else{
html+='<div class="craftRow"><div class="grid" style="grid-template-columns:repeat(3,46px)">';
for(let i=0;i<9;i++)html+='<div class="slot" data-a="craft" data-i="'+i+'"></div>';
html+='</div><div class="arrow">➜</div><div class="grid" style="grid-template-columns:46px"><div class="slot" data-a="result"></div></div></div>';}
html+='<div class="sectionLbl">Инвентарь</div><div class="grid" style="grid-template-columns:repeat(9,46px)">';
for(let i=0;i<27;i++)html+='<div class="slot" data-a="main" data-i="'+i+'"></div>';
html+='</div><div class="sectionLbl">Панель быстрого доступа</div><div class="grid" style="grid-template-columns:repeat(9,46px)">';
for(let i=0;i<9;i++)html+='<div class="slot" data-a="hot" data-i="'+i+'"></div>';
html+='</div>';
p.innerHTML=html;}
function renderAll(){
// горячая панель
const hb=document.getElementById('hotbar');let h='';
for(let i=0;i<9;i++){const s=inv.hot[i];h+='<div class="hslot'+(i===hotSel?' sel':'')+'">'+(s?'<img src="'+iconURL(s.id)+'"><span class="cnt">'+(s.count>1?s.count:'')+'</span>':'')+'</div>';}
hb.innerHTML=h;
// панель
if(uiMode){const p=document.getElementById('panel');
currentRecipe=matchRecipe();
p.querySelectorAll('.slot[data-a]').forEach(el=>{const a=el.dataset.a,i=+el.dataset.i;
if(a==='result'){const r=currentRecipe;el.innerHTML=r?'<img src="'+iconURL(r.o)+'"><span class="cnt">'+(r.c>1?r.c:'')+'</span>':'';return;}
const s=getSlot(a,i);el.innerHTML=s?'<img src="'+iconURL(s.id)+'"><span class="cnt">'+(s.count>1?s.count:'')+'</span>':'';});}
// курсор
const ci=document.getElementById('cursorItem');
if(cursorItem){ci.style.display='block';ci.querySelector('img').src=iconURL(cursorItem.id);ci.querySelector('.cnt').textContent=cursorItem.count>1?cursorItem.count:'';}
else ci.style.display='none';}
const panel=document.getElementById('panel');
panel.addEventListener('mousedown',e=>{const el=e.target.closest('.slot');if(!el)return;e.preventDefault();
const a=el.dataset.a,i=el.dataset.i?+el.dataset.i:-1;if(!a)return;slotDown(a,i,e.button);});
panel.addEventListener('mouseover',e=>{const el=e.target.closest('.slot');if(!el)return;const a=el.dataset.a;if(!a)return;dragEnter(a,+el.dataset.i);});
panel.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('mouseup',()=>{dragActive=false;visited=[];});
document.addEventListener('mousemove',e=>{const ci=document.getElementById('cursorItem');if(cursorItem){ci.style.left=(e.clientX-19)+'px';ci.style.top=(e.clientY-19)+'px';}});
