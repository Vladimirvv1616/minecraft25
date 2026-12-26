// ================== МОБЫ ==================
const mobs=[];
function makeMob(kind){const g=new THREE.Group();
if(kind==='zombie'){
const head=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.5,0.5),new THREE.MeshLambertMaterial({color:0x4caf50}));head.position.y=1.55;
const body=new THREE.Mesh(new THREE.BoxGeometry(0.55,0.75,0.3),new THREE.MeshLambertMaterial({color:0x00897b}));body.position.y=0.95;
const legs=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.6,0.3),new THREE.MeshLambertMaterial({color:0x3949ab}));legs.position.y=0.3;
g.add(head,body,legs);}
else{
const b=new THREE.Mesh(new THREE.BoxGeometry(0.8,0.55,0.8),new THREE.MeshLambertMaterial({color:0x7cb342}));b.position.y=0.28;g.add(b);}
return g;}
function spawnMob(kind,x,y,z){if(mobs.length>=24)return;const m=makeMob(kind);
const e={m:m,kind:kind,hp:kind==='zombie'?10:4,hpMax:kind==='zombie'?10:4,hitT:9,atkT:0,yaw:0,dir:Math.random()*Math.PI*2,hopT:Math.random()*2,burn:0,
pos:new THREE.Vector3(x,y,z),vel:new THREE.Vector3()};
m.position.copy(e.pos);
m.traverse(o=>o.userData.mobRef=e);
mobGroup.add(m);mobs.push(e);}
function killMob(i){const e=mobs[i];
if(e.kind==='zombie')dropItem('flesh',e.pos.x,e.pos.y+0.5,e.pos.z);
mobGroup.remove(e.m);mobs.splice(i,1);}
function flashMob(e){e.m.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.emissive=new THREE.Color(0x881111);}});
e.hitT=0;setTimeout(()=>{e.m.traverse(o=>{if(o.material)o.material.emissive=new THREE.Color(0x000000);});},120);}
function attackMob(){const it=heldItem();const ii=it?ITEMS[it.id]:null;const dmg=(ii&&ii.dmg)||1;
const ray=new THREE.Raycaster();ray.setFromCamera({x:0,y:0},camera);ray.far=3.5;
const hs=ray.intersectObjects(mobGroup.children,true);
if(!hs.length)return false;
const e=hs[0].object.userData.mobRef;if(!e)return false;
const dx=e.pos.x-player.pos.x,dz=e.pos.z-player.pos.z;const d=Math.sqrt(dx*dx+dz*dz)||1;
e.hp-=dmg;flashMob(e);
e.vel.x+=dx/d*6;e.vel.z+=dz/d*6;e.vel.y=4;sfx('hit');
if(e.hp<=0){const i=mobs.indexOf(e);if(i>=0)killMob(i);}
return true;}
let spawnT=3;
function trySpawn(dt){spawnT-=dt;if(spawnT>0)return;spawnT=4;
if(player.dead)return;
if(isNight()){
 if(mobs.filter(m=>m.kind==='zombie').length>=6)return;
 const a=Math.random()*Math.PI*2,r=16+Math.random()*14;
 const x=Math.floor(player.pos.x+Math.sin(a)*r),z=Math.floor(player.pos.z+Math.cos(a)*r);
 if(x<0||z<0||x>=SZ||z>=SZ)return;
 const h=topAt(x,z);if(h<=SEA)return;
 spawnMob('zombie',x+0.5,h+1.02,z+0.5);}
else{
 if(Math.random()>0.25)return;
 if(mobs.filter(m=>m.kind==='slug').length>=4)return;
 const a=Math.random()*Math.PI*2,r=10+Math.random()*16;
 const x=Math.floor(player.pos.x+Math.sin(a)*r),z=Math.floor(player.pos.z+Math.cos(a)*r);
 if(x<0||z<0||x>=SZ||z>=SZ)return;
 const h=topAt(x,z);if(h<=SEA||getB(x,h,z)!==B.GRASS)return;
 spawnMob('slug',x+0.5,h+1.02,z+0.5);}}
function updateMobs(dt){trySpawn(dt);
for(let i=mobs.length-1;i>=0;i--){const e=mobs[i];e.hitT+=dt;e.atkT+=dt;
if(e.kind==='zombie'){
 const dx=player.pos.x-e.pos.x,dz=player.pos.z-e.pos.z;const dist=Math.sqrt(dx*dx+dz*dz);
 if(!player.dead&&dist<24&&dist>0.1){e.yaw=Math.atan2(dx,dz);e.vel.x=Math.sin(e.yaw)*2;e.vel.z=Math.cos(e.yaw)*2;}
 else{e.vel.x=0;e.vel.z=0;}
 if(e.inWater)e.vel.y=Math.max(e.vel.y,1.5);
 if((e.blockedX||e.blockedZ)&&e.onGround)e.vel.y=7;
 if(dist<1.4&&Math.abs(player.pos.y-e.pos.y)<1.6&&e.atkT>1){e.atkT=0;damagePlayer(3,dx/(dist||1),dz/(dist||1));}
 if(!isNight()){e.burn+=dt;if(e.burn>1.5){e.burn=0;e.hp-=2;flashMob(e);if(e.hp<=0){killMob(i);continue;}}}}
else{
 e.hopT-=dt;
 if(e.hopT<=0&&e.onGround){e.hopT=1+Math.random()*2;const a=Math.random()*Math.PI*2;e.dir=a;e.vel.x=Math.sin(a)*2;e.vel.z=Math.cos(a)*2;e.vel.y=5;}
 if((e.blockedX||e.blockedZ)&&e.onGround){e.dir+=Math.PI/2+Math.random();e.vel.x=Math.sin(e.dir)*2;e.vel.z=Math.cos(e.dir)*2;}}
moveEntity(e,dt,e.kind==='zombie'?0.3:0.4,e.kind==='zombie'?1.8:0.6);
e.m.position.copy(e.pos);
if(e.kind==='zombie')e.m.rotation.y=e.yaw||0;
if(e.pos.y<-10){mobGroup.remove(e.m);mobs.splice(i,1);}}}
