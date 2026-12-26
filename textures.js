// ================== ТЕКСТУРЫ ==================
function mkTex(fn){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');fn(x);return {t:new THREE.CanvasTexture(c),c:c};}
function fillNoise(x,cols){for(let i=0;i<16;i++)for(let j=0;j<16;j++){x.fillStyle=cols[Math.floor(Math.random()*cols.length)];x.fillRect(i,j,1,1);}}
const TC={};
function buildTex(){
TC.grassTop=mkTex(x=>fillNoise(x,['#5d9c3f','#549237','#63a544','#4f8c34']));
TC.grassSide=mkTex(x=>{fillNoise(x,['#79553a','#6f4e34','#825b3e','#5f432c']);for(let i=0;i<16;i++){const d=2+Math.floor(Math.random()*3);for(let j=0;j<d;j++){x.fillStyle=['#5d9c3f','#549237','#63a544'][Math.floor(Math.random()*3)];x.fillRect(i,j,1,1);}}});
TC.dirt=mkTex(x=>fillNoise(x,['#79553a','#6f4e34','#825b3e','#5f432c']));
TC.stone=mkTex(x=>fillNoise(x,['#8a8a8a','#7f7f7f','#909090','#757575']));
TC.bedrock=mkTex(x=>fillNoise(x,['#2a2a2a','#1f1f1f','#353535','#151515']));
TC.cobble=mkTex(x=>{fillNoise(x,['#7d7d7d','#727272','#878787']);for(let k=0;k<7;k++){const px=Math.floor(Math.random()*13),py=Math.floor(Math.random()*13),s=2+Math.floor(Math.random()*3);x.fillStyle=Math.random()<0.5?'#5f5f5f':'#9a9a9a';x.fillRect(px,py,s,s);}});
TC.sand=mkTex(x=>fillNoise(x,['#d9cf9a','#e0d6a4','#cfc48e','#e4dcb0']));
TC.logSide=mkTex(x=>{fillNoise(x,['#6b4f2e','#63482a','#735634']);for(let i=0;i<16;i+=3){x.fillStyle='#57401f';x.fillRect(i,0,1,16);}});
TC.logTop=mkTex(x=>{fillNoise(x,['#a08050','#997a4c']);x.strokeStyle='#57401f';x.strokeRect(2,2,12,12);x.strokeRect(5,5,6,6);x.fillStyle='#57401f';x.fillRect(7,7,2,2);});
TC.leaves=mkTex(x=>fillNoise(x,['#3e6b27','#45772c','#365e20','#4c8031']));
TC.planks=mkTex(x=>{fillNoise(x,['#a9834f','#a07b49','#b08a55']);x.fillStyle='#8a6a3c';for(let j=0;j<16;j+=4)x.fillRect(0,j,16,1);});
TC.water=mkTex(x=>{fillNoise(x,['#3d6fd6','#4478e0','#3565c4']);for(let k=0;k<10;k++){x.fillStyle='#5b8cf0';x.fillRect(Math.floor(Math.random()*14),Math.floor(Math.random()*16),3,1);}});
TC.tableTop=mkTex(x=>{fillNoise(x,['#a9834f','#a07b49']);x.strokeStyle='#6b4f2e';x.lineWidth=1;x.strokeRect(0.5,0.5,15,15);x.strokeRect(4.5,4.5,7,7);x.fillStyle='#57401f';x.fillRect(7,0,2,16);x.fillRect(0,7,16,2);});
TC.tableSide=mkTex(x=>{fillNoise(x,['#a9834f','#a07b49']);x.fillStyle='#8a6a3c';for(let j=0;j<16;j+=4)x.fillRect(0,j,16,1);x.fillStyle='#57401f';x.fillRect(2,2,4,5);x.fillRect(10,2,4,5);});
TC.tableFront=mkTex(x=>{fillNoise(x,['#a9834f','#a07b49']);x.fillStyle='#8a6a3c';for(let j=0;j<16;j+=4)x.fillRect(0,j,16,1);x.fillStyle='#57401f';x.fillRect(2,2,5,6);x.fillRect(9,3,5,5);x.fillStyle='#c6c6c6';x.fillRect(3,3,3,2);});
}
function lam(t,o){return new THREE.MeshLambertMaterial(Object.assign({map:t.t},o||{}));}
let MATS={};
function buildMats(){
const grassSide=lam(TC.grassSide),grassTop=lam(TC.grassTop),dirt=lam(TC.dirt);
MATS={};
MATS[1]=[grassSide,grassSide,grassTop,dirt,grassSide,grassSide];
MATS[2]=dirt;MATS[3]=lam(TC.stone);MATS[4]=lam(TC.cobble);MATS[5]=lam(TC.sand);
MATS[6]=[lam(TC.logSide),lam(TC.logSide),lam(TC.logTop),lam(TC.logTop),lam(TC.logSide),lam(TC.logSide)];
MATS[7]=lam(TC.leaves);MATS[8]=lam(TC.planks);
MATS[9]=lam(TC.water,{transparent:true,opacity:0.65});
MATS[10]=[lam(TC.tableSide),lam(TC.tableFront),lam(TC.tableTop),lam(TC.planks),lam(TC.tableSide),lam(TC.tableSide)];
MATS[100]=lam(TC.bedrock);

}
// ================== ИКОНКИ ==================
const ICONS={};
function iconURL(id){if(ICONS[id])return ICONS[id];const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');const it=ITEMS[id];
if(it.b){const names={1:'grassSide',2:'dirt',4:'cobble',5:'sand',6:'logSide',7:'leaves',8:'planks',10:'tableFront'};x.drawImage(TC[names[it.b]||'dirt'].c,0,0);}
else if(id==='stick'){x.strokeStyle='#8a6a3c';x.lineWidth=2;x.beginPath();x.moveTo(4,13);x.lineTo(12,3);x.stroke();}
else if(id==='apple'){x.fillStyle='#c62828';x.beginPath();x.arc(8,9,5,0,7);x.fill();x.fillStyle='#5d4037';x.fillRect(7,2,2,3);x.fillStyle='#4caf50';x.fillRect(9,2,3,2);}
else if(id==='flesh'){x.fillStyle='#b06a4a';x.fillRect(3,5,10,7);x.fillStyle='#7d3f2a';x.fillRect(5,7,2,2);x.fillRect(9,9,2,2);x.fillStyle='#d98f6a';x.fillRect(4,6,3,1);}
else{const wood=(id[0]==='w');const col=wood?'#a9834f':'#8a8a8a';x.strokeStyle='#8a6a3c';x.lineWidth=2;
if(id.includes('sword')){x.strokeStyle=col;x.beginPath();x.moveTo(4,12);x.lineTo(12,3);x.stroke();x.strokeStyle='#6b4f2e';x.beginPath();x.moveTo(5,13);x.lineTo(3,11);x.stroke();}
else{x.strokeStyle='#8a6a3c';x.beginPath();x.moveTo(5,13);x.lineTo(11,7);x.stroke();x.fillStyle=col;
if(id.includes('pick')){x.fillRect(8,2,6,2);x.fillRect(13,3,2,3);x.fillRect(6,3,2,2);}
if(id.includes('axe')){x.fillRect(8,2,5,4);x.fillRect(12,3,2,4);}
if(id.includes('shovel')){x.fillRect(10,2,4,4);}}}
ICONS[id]=c.toDataURL();return ICONS[id];}
