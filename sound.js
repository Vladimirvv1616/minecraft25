// ================== ЗВУК ==================
let AC=null,musicOn=true,musicTimer=0;
function initAudio(){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}
function tone(f,dur,type,vol,slide){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.value=f;if(slide)o.frequency.linearRampToValueAtTime(slide,AC.currentTime+dur);g.gain.value=vol||0.08;g.gain.setValueAtTime(vol||0.08,AC.currentTime);g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+dur);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+dur);}
function sfx(t){if(!AC)return;
if(t==='dig')tone(120,0.08,'square',0.05);
if(t==='break')tone(90,0.25,'square',0.09,60);
if(t==='place')tone(200,0.1,'square',0.07);
if(t==='hurt')tone(160,0.25,'sawtooth',0.12,80);
if(t==='hit')tone(300,0.1,'square',0.08,150);
if(t==='eat'){tone(250,0.08,'square',0.07);setTimeout(()=>tone(220,0.08,'square',0.07),120);}
if(t==='drink')tone(400,0.15,'sine',0.07,600);
if(t==='craft')tone(520,0.12,'sine',0.09,700);
if(t==='craftFail')tone(120,0.12,'sawtooth',0.05);}
const PENTA=[0,3,5,7,10,12,15,17];
function musicTick(dt){if(!AC||!musicOn)return;musicTimer-=dt;if(musicTimer<=0){musicTimer=1.4+Math.random()*1.6;const base=196;const n=PENTA[Math.floor(Math.random()*PENTA.length)];tone(base*Math.pow(2,n/12),1.8,'sine',0.03);if(Math.random()<0.4)setTimeout(()=>tone(base*Math.pow(2,(n+7)/12),1.6,'sine',0.02),350);}}
