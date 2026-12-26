// ================== ГЛАВНЫЙ ==================
const DAY_LEN=600;
let started=false,lastT=0,dayTime=180,autoSaveT=0;
function isNight(){const f=(dayTime%DAY_LEN)/DAY_LEN;return f>0.75||f<0.22;}
function skyColor(f){
 let r,g,b;
 if(f<0.2){r=8;g=8;b=36;}
 else if(f<0.3){const k=(f-0.2)/0.1;r=Math.round(8+127*k);g=Math.round(8+198*k);b=Math.round(36+199*k);}
 else if(f<0.7){r=135;g=206;b=235;}
 else if(f<0.78){const k=(f-0.7)/0.08;r=Math.round(135+95*k);g=Math.round(206-86*k);b=Math.round(235-175*k);}
 else if(f<0.85){const k=(f-0.78)/0.07;r=Math.round(230-222*k);g=Math.round(120-112*k);b=Math.round(60-24*k);}
 else{r=8;g=8;b=36;}
 return (r<<16)|(g<<8)|b;}
function updateSky(){const f=(dayTime%DAY_LEN)/DAY_LEN;
 scene.background.setHex(skyColor(f));
 const a=(f-0.25)*Math.PI*2;
 sun.position.set(Math.cos(a)*80,Math.max(Math.sin(a),0.1)*80+10,30);
 const dl=clamp(Math.sin(a),0,1);
 sun.intensity=0.15+dl*0.75;amb.intensity=0.25+dl*0.5;}
function updatePlayer(dt){
 if(player.dead)return;
 if(uiMode){player.vel.x=0;player.vel.z=0;}
 else{
  const base=(keys.ControlLeft||keys.KeyC)?7:4.5;
  const speed=player.inWater?base*0.55:base;
  let a=0,b=0;
  if(keys.KeyW)a+=1;if(keys.KeyS)a-=1;if(keys.KeyD)b+=1;if(keys.KeyA)b-=1;
  if(a||b){const s=Math.sin(player.yaw),c=Math.cos(player.yaw);
   player.vel.x=(-s*a+c*b)*speed;player.vel.z=(-c*a-s*b)*speed;}
  else{player.vel.x=0;player.vel.z=0;}
  if(keys.Space){if(player.inWater)player.vel.y=4;else if(player.onGround)player.vel.y=8.4;}}
 if(!player.onGround&&!player.inWater)player.fallPeak=Math.max(player.fallPeak,player.pos.y);
 moveEntity(player,dt,0.3,1.8);
 if(player.onGround||player.inWater){const fall=player.fallPeak-player.pos.y;
  if(fall>3.5&&!player.inWater)damagePlayer(Math.floor(fall-3));
  player.fallPeak=player.pos.y;}
 if(player.pos.y<-10)damagePlayer(100);
 camera.position.set(player.pos.x,player.pos.y+1.62,player.pos.z);
 camera.rotation.order='YXZ';
 camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;}
function tick(t){
 requestAnimationFrame(tick);
 const dt=Math.min(0.05,(t-lastT)/1000);lastT=t;
 if(!started||!dt)return;
 if(!uiMode&&!player.dead)mouseHold(dt);
 updatePlayer(dt);
 updateDrops(dt);
 updateMobs(dt);
 survivalTick(dt);
 musicTick(dt);
 dayTime+=dt;
 updateSky();
 updateHUD(dt);
 netTick(dt);
 autoSaveT+=dt;if(autoSaveT>20){autoSaveT=0;try{saveGame();}catch(e){}}
 renderer.render(scene,camera);}
function initGame(){
 initScene();buildTex();buildMats();buildBarrier();
 document.getElementById('saveBtn').onclick=()=>{saveGame();};
 document.getElementById('clickLock').addEventListener('click',()=>{
  initAudio();
  if(AC&&AC.state==='suspended')AC.resume();
  const cl=document.getElementById('clickLock');cl.style.display='none';lockPointer();});
 document.addEventListener('pointerlockchange',()=>{
  const cl=document.getElementById('clickLock');
  if(started&&!uiMode&&!player.dead&&!document.pointerLockElement)cl.style.display='flex';});
 document.addEventListener('keydown',e=>{
  if(!started||uiMode||player.dead)return;
  if(e.code==='KeyF'){const it=heldItem();if(it&&ITEMS[it.id].food)eatFood();else drinkWater();}});
 buildMenu();
 requestAnimationFrame(t=>{lastT=t;tick(t);});}

// ===== КРАСНАЯ ПЛАШКА С ОШИБКОЙ =====
const errPlate=document.createElement('div');
errPlate.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);background:#b3352c;color:#fff;font:14px sans-serif;padding:10px 16px;border-radius:6px;z-index:100;display:none;max-width:92%;white-space:pre-wrap;box-shadow:0 2px 8px rgba(0,0,0,.5)';
document.body.appendChild(errPlate);
function showErr(t){errPlate.textContent=t;errPlate.style.display='block';}
window.addEventListener('error',function(e){
 if(e&&e.message)showErr('Ошибка: '+e.message+' ('+((e.filename||'').split('/').pop()||'?')+':'+(e.lineno||'?')+')');});

// ===== МЕНЮ И НОВЫЙ МИР =====
function addNetBtn(){const ov=document.getElementById('overlay');
 if(!ov||document.getElementById('btnNet'))return;
 const bn=document.createElement('button');bn.id='btnNet';bn.textContent='Онлайн-мир';
 bn.onclick=()=>{if(!started){if(typeof netMenu==='function')netMenu();else showErr('Файл net.js не загрузился — онлайн недоступен');}};
 ov.appendChild(bn);}
function buildMenu(){
 const ov=document.getElementById('overlay');
 if(!ov){showErr('В index.html нет элемента overlay');return;}
 if(!document.getElementById('btnNew')||!document.getElementById('btnCont')){
  ov.innerHTML='<h1>Minecraft 2.5</h1><button id="btnNew">Новый мир</button><button id="btnCont">Продолжить</button>';}
 addNetBtn();
 rebindStartButtons();}
function newWorld(s){
 s=s||Math.floor(Math.random()*99999);
 if(typeof genWorld!=='function'){showErr('Файл world.js не загрузился или сломан');return;}
 try{
  world=new Map();mods={};meshMap=new Map();
  for(let i=mobs.length-1;i>=0;i--)mobGroup.remove(mobs[i].m);
  mobs.length=0;
  for(const d of drops)dropGroup.remove(d.m);
  drops.length=0;
  genWorld(s);
  player.pos.copy(findSpawn());player.vel.set(0,0,0);
  player.hp=20;player.food=20;player.th=20;player.dead=false;player.fallPeak=player.pos.y;
  inv.hot=[];inv.main=[];
  for(let i=0;i<9;i++)inv.hot.push(null);
  for(let i=0;i<27;i++)inv.main.push(null);
  hotSel=0;dayTime=180;started=true;
  renderAll();
  document.getElementById('overlay').style.display='none';
  document.getElementById('clickLock').style.display='flex';
 }catch(e){showErr('Не получилось создать мир: '+(e.message||e));}}
const _rebindStartButtons=rebindStartButtons;
rebindStartButtons=function(){_rebindStartButtons();addNetBtn();};

// ===== БАРЬЕР МИРА И КООРДИНАТЫ =====
let coordsOn=false,fpsT=0,fpsN=0,fpsV=0;
const coordsEl=document.createElement('div');
coordsEl.style.cssText='position:fixed;left:10px;top:10px;color:#fff;background:rgba(0,0,0,0.45);padding:6px 10px;font:14px monospace;white-space:pre;z-index:60;display:none;border-radius:4px;pointer-events:none';
document.body.appendChild(coordsEl);
const bMat=new THREE.MeshBasicMaterial({color:0x59c2f7,transparent:true,opacity:0.25,side:THREE.DoubleSide,depthWrite:false});
function buildBarrier(){
 const H=400,YC=50;
 const mk=(x,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(SZ,H),bMat);m.position.set(x,YC,z);m.rotation.y=ry;scene.add(m);};
 mk(0,SZ/2,Math.PI/2);mk(SZ,SZ/2,Math.PI/2);mk(SZ/2,0,0);mk(SZ/2,SZ,0);}
function updateHUD(dt){
 bMat.opacity=0.18+0.14*(0.5+0.5*Math.sin(performance.now()/500));
 fpsN++;fpsT+=dt;if(fpsT>0.5){fpsV=Math.round(fpsN/fpsT);fpsN=0;fpsT=0;}
 if(coordsOn)coordsEl.textContent='X: '+(player.pos.x-32.5).toFixed(1)+'\nY: '+player.pos.y.toFixed(1)+'\nZ: '+(player.pos.z-32.5).toFixed(1)+'\nFPS: '+fpsV;}
document.addEventListener('keydown',e=>{if(e.code==='KeyK'){coordsOn=!coordsOn;coordsEl.style.display=coordsOn?'block':'none';}});
initGame();
