// ================== ИГРОК ==================
const player={pos:new THREE.Vector3(32,20,32),vel:new THREE.Vector3(),yaw:0,pitch:0,onGround:false,hp:20,food:20,th:20,fallPeak:20,dead:false};
function hits(px,py,pz,hw,h){
if(px-hw<0||px+hw>SZ||pz-hw<0||pz+hw>SZ)return true;
for(let x=Math.floor(px-hw);x<=Math.floor(px+hw);x++)for(let z=Math.floor(pz-hw);z<=Math.floor(pz+hw);z++)for(let y=Math.floor(py);y<=Math.floor(py+h-0.001);y++)if(isSolid(getB(x,y,z)))return true;return false;}
function moveEntity(e,dt,hw,h){const inW=getB(Math.floor(e.pos.x),Math.floor(e.pos.y+0.2),Math.floor(e.pos.z))===B.WATER;e.inWater=inW;
e.vel.y-=(inW?5:26)*dt;if(inW)e.vel.y=Math.max(e.vel.y,-3);else e.vel.y=Math.max(e.vel.y,-40);
e.blockedX=false;e.blockedZ=false;
let nx=e.pos.x+e.vel.x*dt;if(!hits(nx,e.pos.y,e.pos.z,hw,h))e.pos.x=nx;else{e.vel.x=0;e.blockedX=true;}
let nz=e.pos.z+e.vel.z*dt;if(!hits(e.pos.x,e.pos.y,nz,hw,h))e.pos.z=nz;else{e.vel.z=0;e.blockedZ=true;}
let ny=e.pos.y+e.vel.y*dt;e.onGround=false;
if(!hits(e.pos.x,ny,e.pos.z,hw,h))e.pos.y=ny;else{if(e.vel.y<0){e.onGround=true;}e.vel.y=0;}}
function findSpawn(){for(let r=0;r<30;r++){const h=topAt(32,32);if(h>SEA+1)return new THREE.Vector3(32.5,h+2,32.5);}
for(let x=0;x<SZ;x++)for(let z=0;z<SZ;z++){const h=topAt(x,z);if(h>SEA+1)return new THREE.Vector3(x+0.5,h+2,z+0.5);}return new THREE.Vector3(32.5,SY-4,32.5);}

// ================== ЛОМАНИЕ И СТРОЙКА ==================
function raycastBlock(){const ray=new THREE.Raycaster();ray.setFromCamera({x:0,y:0},camera);ray.far=6;
const list=ray.intersectObjects(blockGroup.children,false);
for(const h of list){if(h.object.userData.bl===B.WATER)continue;
const p=h.point.clone().addScaledVector(h.face.normal,-0.01);
return {x:Math.floor(p.x),y:Math.floor(p.y),z:Math.floor(p.z),hit:h};}
return null;}
function breakTime(t){const bi=BI[t];if(!bi)return Infinity;const it=heldItem();const ii=it?ITEMS[it.id]:null;
let spd=1;if(ii&&ii.tool&&ii.tool===bi.t)spd=ii.spd;
let time=bi.h/spd;
if(bi.t==='pick'&&(!ii||ii.tool!=='pick'))time=bi.h*3;
return time;}
function canDrop(t){const bi=BI[t];if(!bi)return false;if(bi.t!=='pick')return true;const it=heldItem();const ii=it?ITEMS[it.id]:null;return !!(ii&&ii.tool==='pick');}
function breakBlock(x,y,z){const t=getB(x,y,z);if(!t||t===B.WATER||y<=0)return;
setB(x,y,z,0);sfx('break');
if(canDrop(t)){const bi=BI[t];const dropId=bi.d||B2I[t];
if(dropId)dropItem(dropId,x+0.5,y+0.3,z+0.5);
if(t===B.LEAVES&&Math.random()<0.1)dropItem('apple',x+0.5,y+0.3,z+0.5);}}
function placeBlock(t){const it=heldItem();if(!it||!ITEMS[it.id].b)return;
const n=t.hit.face.normal;const x=Math.floor(t.hit.point.x+n.x*0.5),y=Math.floor(t.hit.point.y+n.y*0.5),z=Math.floor(t.hit.point.z+n.z*0.5);
if(x<0||z<0||x>=SZ||z>=SZ||y<0||y>=SY)return;
const cur=getB(x,y,z);if(isSolid(cur))return;
// не ставить в себя
const px=player.pos.x,py=player.pos.y,pz=player.pos.z;
if(x+1>px-0.3&&x<px+0.3&&z+1>pz-0.3&&z<pz+0.3&&y+1>py&&y<py+1.8)return;
setB(x,y,z,ITEMS[it.id].b);
it.count--;if(it.count<=0)inv.hot[hotSel]=null;
sfx('place');renderAll();}
function eatFood(){if(uiMode||player.dead)return;const it=heldItem();if(!it)return;const ii=ITEMS[it.id];
if(ii.food){player.food=Math.min(20,player.food+ii.food);player.th=Math.min(20,player.th+ii.th);it.count--;if(it.count<=0)inv.hot[hotSel]=null;sfx('eat');renderAll();}}
function drinkWater(){if(uiMode||player.dead)return;
const inW=getB(Math.floor(player.pos.x),Math.floor(player.pos.y+0.5),Math.floor(player.pos.z))===B.WATER;
if(inW){player.th=Math.min(20,player.th+6);sfx('drink');}}

// ================== УРОН И ВЫЖИВАНИЕ ==================
let foodT=0,thT=0,regenT=0;
function damagePlayer(d,kx,kz){if(player.dead)return;player.hp-=d;sfx('hurt');
if(kx!==undefined){player.vel.x+=kx*5;player.vel.z+=kz*5;player.vel.y=4;}
const rf=document.getElementById('redFlash');rf.style.opacity=0.35;setTimeout(()=>rf.style.opacity=0,150);
if(player.hp<=0){player.hp=0;die();}renderAll();}
function die(){player.dead=true;document.exitPointerLock();
const ov=document.getElementById('overlay');ov.style.display='flex';
ov.innerHTML='<h1 style="color:#f66">Вы погибли!</h1><button id="btnResp">Возродиться</button>';
document.getElementById('btnResp').onclick=respawn;}
function respawn(){player.dead=false;player.hp=20;player.food=20;player.th=20;
player.pos.copy(findSpawn());player.vel.set(0,0,0);player.fallPeak=player.pos.y;
const ov=document.getElementById('overlay');ov.style.display='none';ov.innerHTML='<h1>Minecraft 2.5</h1><button id="btnNew">Новый мир</button><button id="btnCont">Продолжить</button>';
rebindStartButtons();lockPointer();}
function survivalTick(dt){
foodT+=dt;thT+=dt;regenT+=dt;
const sprinting=keys.ControlLeft||keys.KeyC;
if(foodT>(sprinting?18:32)){foodT=0;if(player.food>0)player.food--;}
if(thT>(sprinting?15:26)){thT=0;if(player.th>0)player.th--;}
if(player.food<=0&&regenT>4){regenT=0;damagePlayer(1);}
if(player.th<=0&&regenT>3){regenT=0;damagePlayer(1);}
if(player.food>=17&&player.hp<20&&regenT>4){regenT=0;player.hp=Math.min(20,player.hp+1);player.food-=0.5;}
const bars=[['hpB',player.hp/20],['fdB',player.food/20],['thB',player.th/20]];
for(const b of bars)document.querySelector('#'+b[0]+' .in').style.width=(clamp(b[1],0,1)*100)+'%';}
