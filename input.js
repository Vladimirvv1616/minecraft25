// ================== УПРАВЛЕНИЕ ==================
const keys={};
let hotSel=0,breakT=0,breakTarget=null,placeCd=0,atkCd=0;
let mouseBtns=[false,false,false];
function lockPointer(){document.getElementById('c').requestPointerLock();}
function rebindStartButtons(){const bn=document.getElementById('btnNew'),bc=document.getElementById('btnCont');
if(bn)bn.onclick=()=>{const r=Math.floor(Math.random()*99999);newWorld(r);};
if(bc)bc.onclick=()=>{const s=loadGame();if(!s)newWorld(Math.floor(Math.random()*99999));};}

document.addEventListener('keydown',e=>{
if(keys[e.code])return;keys[e.code]=true;
if(e.code==='KeyE'){if(!player.dead){if(uiMode)closeUI();else openUI('inv');}}
if(e.code==='Escape'&&uiMode)closeUI();
if(e.code==='KeyQ'&&!uiMode&&!player.dead){const it=heldItem();if(it){dropItem(it.id,player.pos.x,player.pos.y+1.4,player.pos.z);it.count--;if(it.count<=0)inv.hot[hotSel]=null;renderAll();}}
if(e.code==='KeyM'){musicOn=!musicOn;}
if(/^Digit[1-9]$/.test(e.code)){hotSel=+e.code[5]-1;renderAll();}
});
document.addEventListener('keyup',e=>{keys[e.code]=false;});

document.addEventListener('mousemove',e=>{
if(uiMode||player.dead)return;
if(document.pointerLockElement!==document.getElementById('c'))return;
player.yaw-=e.movementX*0.0022;
player.pitch-=e.movementY*0.0022;
player.pitch=clamp(player.pitch,-1.55,1.55);});
document.addEventListener('wheel',e=>{if(uiMode)return;hotSel=(hotSel+(e.deltaY>0?1:-1)+9)%9;renderAll();});

document.getElementById('c').addEventListener('mousedown',e=>{
if(uiMode||player.dead)return;
if(document.pointerLockElement!==document.getElementById('c')){lockPointer();return;}
if(e.button===0){atkCd=0;attackMob();breakTarget=null;breakT=0;}
if(e.button===2){const t=raycastBlock();
 if(t&&getB(t.x,t.y,t.z)===B.TABLE){openUI('table');placeCd=0.3;return;}
 if(t)placeBlock(t);placeCd=0.25;}});

// удержание ЛКМ — ломание, удержание ПКМ — стройка
function mouseHold(dt){
if(uiMode||player.dead)return;
const l=mouseBtns[0],r=mouseBtns[2];
placeCd-=dt;atkCd-=dt;
if(r&&placeCd<=0){const t=raycastBlock();if(t&&getB(t.x,t.y,t.z)!==B.TABLE)placeBlock(t);placeCd=0.22;}
if(l){
 if(atkCd<=0){if(attackMob())atkCd=0.35;}
 const t=raycastBlock();
 if(t){const bt=getB(t.x,t.y,t.z);
  if(!bt||bt===B.WATER){breakTarget=null;breakT=0;return;}
  const key=t.x+'|'+t.y+'|'+t.z;
  if(breakTarget!==key){breakTarget=key;breakT=0;}
  breakT+=dt;
  const need=breakTime(bt);
  if(!isFinite(need)){breakTarget=null;breakT=0;return;}
  crackMesh.visible=true;crackMesh.position.set(t.x+0.5,t.y+0.5,t.z+0.5);
  crackMesh.material.opacity=0.15+0.6*Math.min(1,breakT/need);
  if(Math.random()<0.3)sfx('dig');
  if(breakT>=need){breakBlock(t.x,t.y,t.z);breakTarget=null;breakT=0;crackMesh.visible=false;}}
 else{breakTarget=null;breakT=0;crackMesh.visible=false;}}
else{breakTarget=null;breakT=0;crackMesh.visible=false;}
// подсветка блока под прицелом
const t2=raycastBlock();
if(t2){selBox.visible=true;selBox.position.set(t2.x+0.5,t2.y+0.5,t2.z+0.5);}
else selBox.visible=false;}

// трекинг кнопок мыши
addEventListener('mousedown',e=>{mouseBtns[e.button]=true;});
addEventListener('mouseup',e=>{mouseBtns[e.button]=false;});
