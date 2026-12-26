// ================== БЛОКИ И ПРЕДМЕТЫ ==================
const B={GRASS:1,DIRT:2,STONE:3,COBBLE:4,SAND:5,LOG:6,LEAVES:7,PLANKS:8,WATER:9,TABLE:10};
const BI={
1:{n:'Дёрн',h:0.9,t:'shovel',d:'dirt'},
2:{n:'Земля',h:0.75,t:'shovel'},
3:{n:'Камень',h:6,t:'pick',d:'cobble'},
4:{n:'Булыжник',h:6.6,t:'pick'},
5:{n:'Песок',h:0.7,t:'shovel'},
6:{n:'Бревно',h:3,t:'axe'},
7:{n:'Листва',h:0.35},
8:{n:'Доски',h:3,t:'axe'},
9:{n:'Вода',h:1e9},
10:{n:'Верстак',h:3.75,t:'axe'}};
const ITEMS={
grass:{n:'Дёрн',b:1},dirt:{n:'Земля',b:2},cobble:{n:'Булыжник',b:4},sand:{n:'Песок',b:5},log:{n:'Бревно',b:6},leaves:{n:'Листва',b:7},planks:{n:'Доски',b:8},table:{n:'Верстак',b:10},
apple:{n:'Яблоко',food:4,th:1},flesh:{n:'Гнилая плоть',food:2,th:-1},stick:{n:'Палка'},
w_pick:{n:'Деревянная кирка',tool:'pick',spd:2,dmg:2},
s_pick:{n:'Каменная кирка',tool:'pick',spd:4,dmg:3},
w_axe:{n:'Деревянный топор',tool:'axe',spd:2,dmg:3},
s_axe:{n:'Каменный топор',tool:'axe',spd:4,dmg:4},
w_shovel:{n:'Деревянная лопата',tool:'shovel',spd:2,dmg:2},
s_shovel:{n:'Каменная лопата',tool:'shovel',spd:4,dmg:2},
w_sword:{n:'Деревянный меч',dmg:4},
s_sword:{n:'Каменный меч',dmg:5}};
function maxStack(id){return ITEMS[id].tool?1:64;}
const B2I={1:'grass',2:'dirt',4:'cobble',5:'sand',6:'log',7:'leaves',8:'planks',10:'table'};
const RECIPES=[
{p:[['log']],o:'planks',c:4},
{p:[['planks'],['planks']],o:'stick',c:4},
{p:[['planks','planks'],['planks','planks']],o:'table',c:1},
{p:[['planks','planks','planks'],[null,'stick',null],[null,'stick',null]],o:'w_pick',c:1},
{p:[['cobble','cobble','cobble'],[null,'stick',null],[null,'stick',null]],o:'s_pick',c:1},
{p:[['planks'],['planks'],['stick']],o:'w_sword',c:1},
{p:[['cobble'],['cobble'],['stick']],o:'s_sword',c:1},
{p:[['planks','planks'],['planks','stick'],[null,'stick']],o:'w_axe',c:1},
{p:[['cobble','cobble'],['cobble','stick'],[null,'stick']],o:'s_axe',c:1},
{p:[['planks'],['stick'],['stick']],o:'w_shovel',c:1},
{p:[['cobble'],['stick'],['stick']],o:'s_shovel',c:1}];
