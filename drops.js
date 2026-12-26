// ================== ВЫПАВШИЕ ПРЕДМЕТЫ ==================
const drops=[];
function dropItem(id,x,y,z){const it=ITEMS[id];if(!it)return;const m=new THREE.Mesh(boxGeo,MATS[ITEMS[id].b]?MATS[ITEMS[id].b]:new THREE.MeshLambertMaterial({color:0xa9834f}));
if(!it.b){m.material=new THREE.MeshBasicMaterial({color:id[0]==='w'?0xa9834f:(id==='stick'?0x8a6a3c:0x8a8a8a)});}
m.scale.set(0.3,0.3,0.3);m.position.set(x,y,z);dropGroup.add(m);
drops.push({m:m,id:id,vel:new THREE.Vector3((Math.random()-0.5)*2,3,(Math.random()-0.5)*2),t:0});}
function updateDrops(dt){for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.t+=dt;d.vel.y-=18*dt;
let ny=d.m.position.y+d.vel.y*dt;
if(isSolid(getB(Math.floor(d.m.position.x),Math.floor(ny-0.15),Math.floor(d.m.position.z)))){ny=Math.floor(ny-0.15)+1+0.15;d.vel.y=0;d.vel.x*=0.8;d.vel.z*=0.8;}
d.m.position.y=ny;
d.m.position.x+=d.vel.x*dt;d.m.position.z+=d.vel.z*dt;
d.m.rotation.y+=dt*2;
const dx=player.pos.x-d.m.position.x,dy=(player.pos.y+0.9)-d.m.position.y,dz=player.pos.z-d.m.position.z;const dist=Math.sqrt(dx*dx+dy*dy+dz*dz);
if(dist<2.4&&d.t>0.5){d.m.position.x+=dx/dist*dt*4;d.m.position.z+=dz/dist*dt*4;d.m.position.y+=dy/dist*dt*4;}
if(dist<0.9&&d.t>0.5){addToInventory(d.id,1);dropGroup.remove(d.m);drops.splice(i,1);sfx('craft');continue;}
if(d.t>300){dropGroup.remove(d.m);drops.splice(i,1);}}}
