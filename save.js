// ================== СОХРАНЕНИЕ ==================
const SAVE_KEY='minecraft25_v1';
function invToStr(arr){return arr.map(s=>s?s.id+':'+s.count:'');}
function strToInv(a){return a.map(x=>{if(!x)return null;const p=String(x).split(':');return {id:p[0],count:Math.max(1,+p[1]||1)};});}
function saveGame(){
 if(!world.size)return;
 try{
  const bl=[];for(const k of world.keys())bl.push(k+':'+world.get(k));
  const data={w:bl,seed:seed,hot:invToStr(inv.hot),main:invToStr(inv.main),
   px:player.pos.x,py:player.pos.y,pz:player.pos.z,
   hp:player.hp,fd:player.food,th:player.th,day:dayTime};
  localStorage.setItem(SAVE_KEY,JSON.stringify(data));
  const b=document.getElementById('saveBtn');
  if(b){const o=b.textContent;b.textContent='Сохранено!';setTimeout(()=>{b.textContent=o;},800);}
 }catch(e){}}
function loadGame(){
 let data=null;
 try{const raw=localStorage.getItem(SAVE_KEY);if(raw)data=JSON.parse(raw);}catch(e){return null;}
 if(!data||!data.w||!data.w.length)return null;
 world=new Map();mods={};meshMap=new Map();
 for(const s of data.w){const i=s.lastIndexOf(':');world.set(s.slice(0,i),+s.slice(i+1));}
 heights=new Array(SZ*SZ).fill(-1);
 for(let x=0;x<SZ;x++)for(let z=0;z<SZ;z++)updateHeight(x,z);
 genMode=false;blockGroup.clear();
 for(const [key,t] of world){const p=key.split('|');if(needMesh(+p[0],+p[1],+p[2]))addMesh(+p[0],+p[1],+p[2]);}
 seed=data.seed||1;
 inv.hot=strToInv(data.hot||[]);inv.main=strToInv(data.main||[]);
 while(inv.hot.length<9)inv.hot.push(null);
 while(inv.main.length<27)inv.main.push(null);
 for(let i=mobs.length-1;i>=0;i--)mobGroup.remove(mobs[i].m);
 mobs.length=0;
 for(const d of drops)dropGroup.remove(d.m);
 drops.length=0;
 player.pos.set(data.px||32,data.py||20,data.pz||32);player.vel.set(0,0,0);
 player.hp=data.hp!=null?data.hp:20;player.food=data.fd!=null?data.fd:20;player.th=data.th!=null?data.th:20;
 player.dead=false;player.fallPeak=player.pos.y;
 dayTime=data.day||180;
 started=true;
 document.getElementById('overlay').style.display='none';
 document.getElementById('clickLock').style.display='flex';
 renderAll();
 return true;}
