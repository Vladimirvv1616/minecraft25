// world.js — генерация мира: плавный рельеф, вода, песок, кривой бедрок на дне
// Заменяет прежний world.js целиком. Остальные файлы не трогать.

var WORLD_W=64, WORLD_H=40;
if(typeof WIDTH!=='undefined')WORLD_W=WIDTH;
if(typeof HEIGHT!=='undefined')WORLD_H=HEIGHT;

// Номера блоков: берём из config.js, если они там есть, иначе свои запасные
var B_AIR   = (typeof AIR    !=='undefined')?AIR:0;
var B_GRASS = (typeof GRASS  !=='undefined')?GRASS:1;
var B_DIRT  = (typeof DIRT   !=='undefined')?DIRT:2;
var B_STONE = (typeof STONE  !=='undefined')?STONE:3;
var B_SAND  = (typeof SAND   !=='undefined')?SAND:4;
var B_WATER = (typeof WATER  !=='undefined')?WATER:9;
var B_BEDROCK=100;

var WATER_LEVEL=27; // уровень воды: чуть ниже ровной поверхности

var world=new Uint8Array(WORLD_W*WORLD_H*WORLD_W);

function idx(x,y,z){
  return y*WORLD_W*WORLD_W+z*WORLD_W+x;
}
function inWorld(x,y,z){
  return x>=0&&x<WORLD_W&&z>=0&&z<WORLD_W&&y>=0&&y<WORLD_H;
}
function getBlock(x,y,z){
  x=x|0;y=y|0;z=z|0;
  if(!inWorld(x,y,z))return B_AIR;
  return world[idx(x,y,z)];
}
function setBlock(x,y,z,t){
  x=x|0;y=y|0;z=z|0;
  if(!inWorld(x,y,z))return;
  world[idx(x,y,z)]=t;
}
function isSolid(t){
  return t!==B_AIR&&t!==B_WATER;
}

// Плавная высота поверхности: медленные волны, перепад всего 24..31 блок,
// ходить спокойно, никакого паркура. В низинках (24-26) — озёрца.
function terrainH(x,z){
  var h=28
    +Math.round(3*Math.sin(x*0.09)*Math.cos(z*0.07))
    +Math.round(2*Math.sin((x+z)*0.05));
  if(h<WATER_LEVEL-2)h=WATER_LEVEL-2;   // мелкие озёрца максимум на 2 блока ниже воды
  if(h>WORLD_H-6)h=WORLD_H-6;
  return h;
}

function genWorld(){
  world=new Uint8Array(WORLD_W*WORLD_H*WORLD_W);
  for(var x=0;x<WORLD_W;x++){
    for(var z=0;z<WORLD_W;z++){
      var h=terrainH(x,z);

      // Кривой бедрок на дне: где-то 1 слой, где-то вспучивается до 4
      var bedY=Math.max(0,Math.min(3,Math.floor((Math.sin(x*12.9898)+Math.cos(z*78.233))*1.5+1.5)));

      for(var y=0;y<=h;y++){
        var t;
        if(y<=bedY){
          t=B_BEDROCK;                      // дно: нерушимый бедрок
        }else if(y>=h-3&&h>WATER_LEVEL+1){
          // верхние слои суши над водой: трава сверху, под ней земля
          t=(y===h)?B_GRASS:B_DIRT;
        }else if(y>=h-1&&h<=WATER_LEVEL+1){
          t=B_SAND;                         // берега и дно озёр — песок
        }else if(y>=h-4){
          t=B_DIRT;                         // под берегом тоже немного земли
        }else{
          t=B_STONE;                        // камень: 20-30 слоёв до бедрока
        }
        world[idx(x,y,z)]=t;
      }
      // вода в низинах
      for(var y2=h+1;y2<=WATER_LEVEL;y2++){
        world[idx(x,y2,z)]=B_WATER;
      }
    }
  }
}

// Высота поверхности в точке: для спавна игрока
function getSurface(x,z){
  x=x|0;z=z|0;
  x=Math.max(0,Math.min(WORLD_W-1,x));
  z=Math.max(0,Math.min(WORLD_W-1,z));
  for(var y=WORLD_H-1;y>0;y--){
    var t=world[idx(x,y,z)];
    if(isSolid(t))return y;
  }
  return 0;
}
// второе имя на случай, если main.js зовёт по-другому
var surfaceY=getSurface;

// Экспорт в глобальную область, если проект так устроен
if(typeof window!=='undefined'){
  window.genWorld=genWorld;
  window.getBlock=getBlock;
  window.setBlock=setBlock;
  window.isSolid=isSolid;
  window.getSurface=getSurface;
  window.surfaceY=surfaceY;
  window.terrainH=terrainH;
  window.BEDROCK=B_BEDROCK;
  window.WATER_LEVEL=WATER_LEVEL;
}
