// ================== СЕТЬ ==================
let netActive=false,netIsHost=false,netMode=0,conns=[],others=new Map(),netSendT=0,tryFn=null,peer=null,troom=null;
const _netSetB=setB;
setB=function(x,y,z,t){_netSetB(x,y,z,t);if(netActive)netSend({t:'b',x:x,y:y,z:z,v:t});};
function netMsgShow(t){let el=document.getElementById('netMsg');
 if(!el){el=document.createElement('div');el.id='netMsg';
  el.style.cssText='position:fixed;top:46px;left:50%;transform:translateX(-50%);color:#fff;font:bold 15px sans-serif;text-shadow:1px 1px 0 #000;z-index:70;text-align:center;background:rgba(0,0,0,.55);padding:6px 14px;border-radius:6px';
  document.body.appendChild(el);}
 if(!t){el.style.display='none';return;}
 el.style.display='block';el.textContent=t;}
function hashCode(str){let h=0;for(let i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))|0;return Math.abs(h);}
function modsDump(){const a=[];for(const k in mods)a.push([k,mods[k]]);return a;}
function netSend(d){if(!netActive)return;
 if(netMode===1){for(const c of conns){try{c.send(d);}catch(e){}}}
 else if(netMode===2&&tryFn){try{tryFn(d);}catch(e){}}}
function mkOther(id){let o=others.get(id);
 if(!o){o={mesh:new THREE.Mesh(boxGeo,new THREE.MeshLambertMaterial({color:0xffa726})),last:0};
  o.mesh.scale.set(0.6,1.8,0.6);scene.add(o.mesh);others.set(id,o);}
 return o;}
function onNetData(d,c){
 if(!d)return;
 if(d.t==='hi'){if(!netIsHost){newWorld(d.seed);if(d.blks)for(const b of d.blks){const p=b[0].split('|');_netSetB(+p[0],+p[1],+p[2],b[1]);}}return;}
 if(d.t==='b'){_netSetB(d.x,d.y,d.z,d.v);return;}
 if(d.t==='p'){const o=mkOther(c.peer);o.mesh.position.set(d.x,d.y,d.z);o.last=performance.now();}}
function addConn(c){conns.push(c);
 c.on('data',(d)=>onNetData(d,c));
 c.on('close',()=>{conns=conns.filter(x=>x!==c);netMsgShow('Друг вышел из мира');});}
function netMenu(){
 netMsgShow('Нажми 1 — создать мир и получить код. Нажми 2 — ввести код друга.');
 const h=(e)=>{
  if(e.code==='Digit1'){document.removeEventListener('keydown',h);netHost();return;}
  if(e.code==='Digit2'){document.removeEventListener('keydown',h);netJoin();return;}
  if(e.code==='Escape'||e.code==='KeyE'){document.removeEventListener('keydown',h);netMsgShow('');return;}};
 document.addEventListener('keydown',h);}
function netHost(){
 netMsgShow('Создаю комнату (способ 1 из 2)...');
 netMode=0;
 try{peer=new Peer({config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:global.stun.twilio.com:3478'}]}});}
 catch(e){tryFallback();return;}
 peer.on('open',(id)=>{
  if(netMode===2)return;
  netMode=1;netIsHost=true;netActive=true;
  newWorld(hashCode(id));
  peer.on('connection',(c)=>{addConn(c);c.on('open',()=>{c.send({t:'hi',seed:seed,blks:modsDump()});});});
  netMsgShow('Мир готов! Код: '+id+'-1 — отправь его другу.');});
 peer.on('error',(e)=>{
  if(netActive&&netMode===1)return;
  netMsgShow('Способ 1 не сработал ('+(e.type||'?')+'). Пробую запасной...');
  tryFallback();});
 setTimeout(()=>{if(netMode===0)tryFallback();},8000);}
function tryFallback(){
 if(netMode!==0)return;
 netMode=2;
 loadTry(()=>{
  if(netActive)return;
  const rk='mc25'+Math.floor(Math.random()*1e9).toString(36);
  troom=window.trystero.joinRoom({appId:'minecraft25game'},rk);
  netIsHost=true;netActive=true;conns=[];others.clear();
  newWorld(hashCode(rk));
  const pair=troom.makeAction('msg');
  tryFn=pair[0];
  pair[1]((d,id)=>onNetData(d,{peer:id}));
  troom.onPeerJoin((id)=>{try{tryFn({t:'hi',seed:seed,blks:modsDump()},id);}catch(e){}});
  netMsgShow('Мир готов! Код: '+rk+'-2 — отправь его другу.');});}
function loadTry(cb){
 if(window.trystero&&window.trystero.joinRoom){cb();return;}
 netMsgShow('Загружаю запасной способ...');
 const s=document.createElement('script');
 s.src='https://cdn.jsdelivr.net/npm/trystero@0.19.1/dist/trystero.min.js';
 s.onload=cb;
 s.onerror=()=>{netMsgShow('Не загрузился запасной способ. Проверь интернет и обнови страницу.');netMode=0;};
 document.head.appendChild(s);}
function netJoin(){
 const code=prompt('Вставь код мира друга:');
 if(!code)return;
 const c2=code.trim();
 if(c2.slice(-2)==='-1'){
  netMsgShow('Подключаюсь (способ 1 из 2)...');
  try{peer=new Peer();}catch(e){netMsgShow('Ошибка сети: '+e);return;}
  peer.on('open',()=>{
   const conn=peer.connect(c2.slice(0,-2));
   addConn(conn);
   conn.on('open',()=>{netActive=true;netIsHost=false;netMsgShow('Подключён! Ждём мир от хозяина...');});
   conn.on('error',()=>netMsgShow('Не получилось подключиться. Проверь код.'));
   setTimeout(()=>{if(!netActive)netMsgShow('Не подключилось за 20 секунд. Проверь код или попроси хозяина пересоздать мир.');},20000);});
  peer.on('error',(e)=>{if(!netActive)netMsgShow('Ошибка сети: '+(e.type||'?'));});
  return;}
 if(c2.slice(-2)==='-2'){
  netMsgShow('Подключаюсь (запасной способ)...');
  loadTry(()=>{
   const rk=c2.slice(0,-2);
   troom=window.trystero.joinRoom({appId:'minecraft25game'},rk);
   netIsHost=false;
   const pair=troom.makeAction('msg');
   tryFn=pair[0];
   pair[1]((d,id)=>onNetData(d,{peer:id}));
   troom.onPeerJoin(()=>{netActive=true;netMsgShow('Подключён! Ждём мир от хозяина...');});
   netMsgShow('Ищем хозяина мира...');});
  return;}
 netMsgShow('Код выглядит странно. Он должен заканчиваться на -1 или -2.');}
function netAnnounce(s){if(netActive&&netIsHost)netSend({t:'hi',seed:s,blks:modsDump()});}
function netTick(dt){
 if(!netActive)return;
 netSendT-=dt;
 if(netSendT<=0){netSendT=0.1;netSend({t:'p',x:player.pos.x,y:player.pos.y,z:player.pos.z});}
 const now=performance.now();
 for(const [id,o] of others){if(now-o.last>5000){scene.remove(o.mesh);others.delete(id);}}}
