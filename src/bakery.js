import {ink,dark,cream,white,oak,walnut,milk,birch,blush,blue,pine,honey,lilac,green,tint,random} from './pixel.js'
import {plan,mat,floorPlant,tallLight,roundTable,vase,orb,pillow,pennant,nightSky} from './shared.js'
import {rug,poster,stringLight,hanging,windowArt,mirror} from './room.js'
import {plant,pot,ivy,leaf,frame,bookRow,stack,clock,lamp,mug} from './props.js'
import {grain,contact,shelf,stool,legs,desk,bookcase,dresser} from './furniture.js'
import {cabinet,table,canister,plates,bowl,cutlery,bottle,runner,tileWall} from './kitchen.js'
import {define,folded,generic} from './items.js'

import {bread,kettle,biscuits} from './kitchen.js'
import {sofa} from './lounge.js'
import {bloom} from './creative.js'

function donut(p,x,y,Q=blush){
  p.oval(x,y-5,10,6,oak[1],ink);p.oval(x,y-7,10,6,Q[1],dark)
  p.path([x-8,y-8,x-4,y-11,x+2,y-11],Q[0],2)
  p.oval(x,y-7,3,2,walnut[1],ink)
  for(let j=0;j<8;j++){
    const t=j*Math.PI/4
    p.dot(x+Math.cos(t)*6,y-7+4*Math.sin(t),[cream,honey[0],pine[0]][j%3],2,1)
  }
}
export function cake(p,x,y,Q=blush){
  p.oval(x,y-3,16,5,blue[0],ink);p.oval(x,y-4,14,4,white)
  p.round(x-12,y-17,25,14,oak[0],ink,3)
  p.rect(x-11,y-11,23,3,Q[1])
  p.oval(x,y-16,12,5,Q[0],ink)
  for(let i=-2;i<=2;i++)p.oval(x+i*4,y-15+(i%2===0?1:2),3,3,milk[0])
  p.oval(x,y-18,10,4,milk[0])
  for(const [u,v] of [[-6,-19],[4,-20],[0,-17]]){
    p.oval(x+u,y+v,3,4,blush[2],ink)
    p.dot(x+u-1,y+v-2,blush[0],2);p.dot(x+u-1,y+v-4,green[1],3,2)
  }
}
function cupcake(p,x,y,Q=pine){
  pot(p,x,y,9,Q)
  for(let i=0;i<3;i++)p.oval(x,y-13-4*i,9-2*i,4,i%2?cream:milk[0],dark)
  p.oval(x+1,y-26,3,3,blush[2],ink)
  p.path([x,y-28,x+1,y-30,x+4,y-32],green[3])
  p.flower(x-2,y-9,Q[4],honey[1],2)
}
function milkBottle(p,x,y){
  p.round(x-7,y-18,15,19,white,ink,3)
  p.rect(x-5,y-25,11,10,milk[0],ink)
  p.rect(x-5,y-17,11,4,milk[0])
  p.round(x-6,y-26,13,6,blue[1],ink)
  p.rect(x-6,y-13,13,9,blue[0])
  p.heart(x,y-9,white)
}
function coffeeCup(p,x,y,Q=oak){
  p.poly([x-9,y-19,x+9,y-19,x+7,y-1,x-6,y-1],cream,ink)
  p.rect(x-7,y-14,15,9,Q[1],Q[3])
  p.round(x-10,y-23,21,6,walnut[2],ink)
  p.dot(x-8,y-22,walnut[0],15,1);p.heart(x,y-10,cream)
}
function cakeStand(p,x,y){
  p.oval(x,y-2,8,3,milk[1],ink)
  p.rect(x-2,y-13,5,10,milk[0],ink)
  p.oval(x,y-14,15,6,pine[1],ink);p.oval(x,y-16,15,5,pine[4],ink)
  donut(p,x,y-15,lilac)
}
const bakeryTop='counter table shelf'
define('donut','Pink donut',[15,13],bakeryTop,'plush',donut)
define('cake','Berry cake',[21,17],bakeryTop,'cup',cake)
define('cupcake','Cherry cupcake',[15,12],bakeryTop,'cup',cupcake)
define('milk','Milk bottle',[11,11],bakeryTop,'cup',milkBottle)
define('latte','Iced latte',[12,12],bakeryTop,'cup',coffeeCup)
define('stand','Cake stand',[21,16],bakeryTop,'cup',cakeStand)
define('buns','Morning buns',[19,16],bakeryTop,'cup',(p,x,y)=>{plates(p,x,y,milk,1);donut(p,x-3,y-4,honey);donut(p,x+2,y-10,oak)})
define('cream','Whipped cream',[11,11],bakeryTop,'cup',(p,x,y)=>canister(p,x,y,milk,15,2))
define('matcha','Matcha cup',[12,12],bakeryTop,'cup',(p,x,y)=>coffeeCup(p,x,y,green))

function espresso(p,x,z,h){
  p.block(x,z,h,46,28,4,blue)
  p.block(x,z,h+3,46,8,32,walnut)
  p.block(x,z,h+22,46,23,13,blush)
  p.block(x+4,z+8,h+4,4,18,21,blush)
  for(let i of [11,28]){
    p.block(x+i,z+9,h+16,8,6,7,blue)
    p.oval(...p.pt(x+i+3,z+24,h+28),4,4,cream,ink)
    p.edge([x+i+3,z+24,h+28],[x+i+4,z+24,h+31],ink)
  }
  p.block(x+41,z,h+4,5,24,19,blush)
  p.block(x+6,z+12,h+35,34,9,2,milk)
  mug(p,...p.pt(x+20,z+16,h+6),milk)
  for(let i of [0,1])mug(p,...p.pt(x+12+17*i,z+16,h+37),[honey,pine][i])
}
function menu(p,x,y,w){
  p.front(x,1,y,w,53,oak[1],ink)
  p.front(x+3,1,y+3,w-6,47,'#375660',walnut[3])
  for(let j=0;j<4;j++){
    const h=y+9+j*8
    p.edge([x+8,1,h],[x+25+j%3*5,1,h],cream,2,3)
    p.edge([x+w-14,1,h],[x+w-7,1,h],honey[0],2,3)
  }
  p.heart(...p.pt(x+16,1,y+42),blush[1])
  p.edge([x+23,1,y+43],[x+w-12,1,y+43],white,2)
}
function cafeScene(l,add,image){
  const t=l.t
  add(3,p=>{
    windowArt(p,t,image,22,146,51,67,l.view)
    p.mirror(()=>{
      for(let i=0;i<18;i++){
        const x=15+i*9,P=i%2?blush:milk
        p.face([[x,0,128],[x+9,0,128],[x+9,14,111],[x,14,111]],P[0],P[2])
        p.front(x,14,102,9,9,P[1],P[2])
        p.edge([x+1,14,104],[x+7,14,104],P[0],2)
      }
    })
    tileWall(p,20,216,33,38,t.trim)
    menu(p,74,71,57)
    stringLight(p,false,10,226,130,9)
    poster(p,174,77,31,37,1)
    hanging(p,184,127,22)
  })
  add(4,p=>{
    mat(p,75,79,77,87,t.rug,milk,1)
    for(const o of l.solids)contact(p,...o.slice(0,4))
  })
  add(10,p=>{
    cabinet(p,48,4,105,36,44,t.trim,milk,4)
    espresso(p,51,10,45)
    cabinet(p,158,4,74,35,38,blush,birch,3)
    shelf(p,t,146,83,80,16)
    cakeStand(p,...p.pt(214,22,39))
    p.mirror(()=>sofa(p,27,5,114,40,blush))
    pillow(p,...p.pt(22,46,29),milk,1)
    pillow(p,...p.pt(22,119,29),pine,0)
    floorPlant(p,23,183,14,birch,2)
  })
  add(25,p=>{
    roundTable(p,72,83,34,38,birch)
    bloom(p,...p.pt(60,77,34),blush)
    roundTable(p,92,161,34,37,birch)
    stool(p,t,79,183)
    stool(p,t,107,81)
    cabinet(p,165,116,66,36,37,t.wall,birch,3)
    bread(p,...p.pt(217,126,38))
    p.block(164,115,38,69,2,25,birch)
  })
}
export function cafe(){
  return plan('Honey Café','Patisserie|Coffee break|Dishes',[
    'donut cupcake buns cake cookies stand','latte milk cream coffee matcha sugar','teapot heartCup plates bowl linen mug'
  ],[[138,62],[157,171],[203,79]],[
    ['espresso','counter',105,6,45,31,45],['sweets','counter',160,7,38,28,39],['display','counter',167,119,32,30,38],
    ['tea','table',59,68,29,30,34,26,{block:[[53,69,14,15]]}],['table','table',76,145,32,32,34],
    ['seat','sofa',21,64,22,40,29],['stool','chair',81,185,21,20,31],['pastry','shelf',169,2,32,13,83]
  ],cafeScene,{
    cat:[90,195,31],tile:true,startAt:[124,187],
    cabinets:[['Coffee bar',48,4,105,36,44],['Cake cabinet',158,4,74,35,38],['Display',165,116,66,36,37,false,2,'wall']],
    solids:[[48,4,105,36],[158,4,74,35],[5,27,40,114],[9,169,29,30,48,10],[46,57,52,52,34,25],[67,136,50,50,34,25],[79,183,26,24,31,25],[107,81,26,24,31,25],[165,116,66,36,38,25]],
    dirt:'coffee bits wrapper flour dust bits coffee flour leaf bits',
    dots:[[122,120],[42,155],[203,183],[96,163,34],[168,61],[75,124],[129,20,45],[148,88],[220,98],[139,161],[190,128,38],[130,66],[171,184],[53,166],[187,22,39],[77,93,34]]
  })
}
