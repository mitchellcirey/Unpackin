import {ink,dark,cream,white,oak,walnut,milk,birch,blush,blue,pine,honey,lilac,green,tint,random} from './pixel.js'
import {plan,mat,floorPlant,tallLight,roundTable,vase,orb,pillow,pennant,nightSky} from './shared.js'
import {rug,poster,stringLight,hanging,windowArt,mirror} from './room.js'
import {plant,pot,ivy,leaf,frame,bookRow,stack,clock,lamp,mug} from './props.js'
import {grain,contact,shelf,stool,legs,desk,bookcase,dresser} from './furniture.js'
import {cabinet,table,canister,plates,bowl,cutlery,bottle,runner,tileWall} from './kitchen.js'
import {define,folded,generic} from './items.js'

import {sail} from './coast.js'
import {brushes} from './creative.js'
function train(p,x,y,Q=blush,wagon=false){
  p.at(x,y-9,()=>{
    p.block(-11,-5,0,22,10,5,blue)
    if(wagon){
      p.block(-10,-5,4,20,10,8,Q)
      p.top(-8,-4,12,16,8,walnut[2],ink)
    }else{
      p.block(-11,-4,4,12,8,7,Q)
      p.block(-9,-2,11,4,4,6,walnut)
      p.block(-10,-3,16,6,6,3,blue)
      p.block(1,-5,4,10,10,14,honey)
      p.front(3,5,9,6,7,blue[0],ink)
      p.block(0,-6,18,12,12,3,Q)
    }
    for(const a of [-7,6]){
      p.oval(...p.pt(a,6,1),4,4,ink)
      p.oval(...p.pt(a,6,1),2,2,honey[0],Q[2])
    }
  })
}
function blocks(p,x,y){
  p.at(x,y-6,()=>{
    for(const [u,v,h,Q] of [[-11,-6,0,pine],[1,-6,0,honey],[-3,-4,11,blush]]){
      p.block(u,v,h,11,11,11,Q)
      p.star(...p.pt(u+5,v+11,h+5),cream,3)
    }
  })
}
function rocket(p,x,y,Q=blush){
  p.poly([x-10,y,x-6,y-13,x+6,y-13,x+10,y,x,y-4],Q[1],ink)
  p.oval(x,y-15,7,13,cream,ink)
  p.poly([x-6,y-21,x,y-32,x+6,y-21],Q[1],ink)
  p.oval(x,y-15,4,4,blue[0],ink)
  p.dot(x-2,y-17,white,2);p.rect(x-5,y-6,11,4,Q[1],ink)
}
function hammer(p,x,y){
  p.line(x-7,y-4,x+5,y-21,ink,5)
  p.line(x-6,y-3,x+6,y-20,oak[0],3)
  p.line(x-2,y-25,x+11,y-16,blue[3],6)
  p.line(x-1,y-24,x+12,y-15,blue[0],4)
}
function toolbox(p,x,y){
  p.round(x-6,y-21,12,10,blue[2],ink)
  p.round(x-4,y-19,8,7,cream,ink)
  p.round(x-14,y-16,28,16,blush[1],ink,3)
  p.rect(x-13,y-13,26,4,blush[0])
  p.line(x-13,y-9,x+12,y-9,blush[3])
  for(let i of [-8,5])p.rect(x+i,y-12,5,7,milk[0],ink)
}
function top(p,x,y,Q=pine){
  p.line(x-1,y-17,x-1,y-1,walnut[3],3)
  p.poly([x-12,y-11,x,y-18,x+12,y-11,x,y-2],Q[1],ink)
  p.oval(x,y-12,12,6,honey[0],ink)
  p.oval(x,y-13,8,4,blush[1],dark)
  p.rect(x-2,y-23,5,11,birch[0],ink)
}
function windmill(p,x,y,Q=pine){
  p.rect(x-1,y-23,4,23,oak[1],ink)
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2
    const q=(u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,y-21+Math.sin(a)*u+Math.cos(a)*v]
    p.poly([x,y-21,...q(2,-12),...q(11,-9)],j%2?Q[0]:blush[1],ink)
  }
  p.oval(x,y-21,3,3,honey[0],ink)
}
const bench='table worktop desk shelf counter'
define('train','Little engine',[21,12],bench,'wood',train)
define('wagon','Train car',[21,12],bench,'wood',(p,x,y)=>train(p,x,y,pine,true))
define('blocks','Wooden blocks',[21,14],bench,'wood',blocks)
define('rocket','Wooden rocket',[14,10],bench,'wood',rocket)
define('top','Spinning top',[14,12],bench,'wood',top)
define('hammer','Toy hammer',[15,14],bench,'wood',hammer)
define('toolbox','Toolbox',[20,13],bench,'wood',toolbox)
define('pinwheel','Pinwheel',[14,11],bench,'soft',windmill)

function workshop(l,add,image){
  const t=l.t
  add(3,p=>{
    windowArt(p,t,image,31,89,52,67,l.view)
    p.front(57,4,54,107,67,birch[1],ink)
    p.front(59,4,56,103,63,oak[1],walnut[2])
    for(let j=0;j<10;j++)p.edge([62,4,60+6*j],[161,4,60+6*j],walnut[2],2,6)
    for(const [i,j] of [[0,0],[1,1],[2,0]]){
      const [x,y]=p.pt(78+33*i,5,72+j*11)
      if(i===0)hammer(p,x,y)
      if(i===1)windmill(p,x,y)
      if(i===2)rocket(p,x,y)
      p.dot(x,y+2,birch[0],3)
    }
    pennant(p,5,232,129,14)
    poster(p,182,83,36,29,1)
    stringLight(p,true,12,185,119,12)
  })
  add(4,p=>{
    rug(p,137,123,76,t.rug)
    for(const b of l.solids)contact(p,...b.slice(0,4))
  })
  add(10,p=>{
    cabinet(p,48,5,113,35,43,t.wall,birch,4)
    brushes(p,...p.pt(62,16,44),blush)
    blocks(p,...p.pt(143,21,44))
    shelf(p,t,166,64,71,16)
    p.block(171,7,0,57,36,25,blush)
    p.block(169,5,23,61,40,6,oak)
    p.heart(...p.pt(201,43,13),cream)
    p.mirror(()=>table(p,28,6,87,36,38,birch))
    sail(p,...p.pt(22,93,38),blue,18)
    bookcase(p,t,4,128,28,70)
    top(p,...p.pt(20,174,56))
    plant(p,...p.pt(20,14,0),10,2,pine)
    stool(p,t,57,51)
  })
  add(24,p=>{
    table(p,93,138,95,50,31,oak)
    p.top(98,140,31,86,42,green[1],ink)
    for(let i=0;i<2;i++){
      const d=4+i*5
      p.top(98+d,140+d,31,86-d*2,42-d*2,null,walnut[3])
    }
    for(let j=0;j<76;j+=6){
      for(let k of [143,173])p.edge([103+j,k,31],[103+j,k+6,31],walnut[1],2)
    }
    train(p,...p.pt(118,148,31))
    stool(p,t,60,152)
  })
}
export function toys(){
  return plan('Toy Workshop','Tools|Miniatures|Treasures',[
    'toolbox hammer brushes pinkPaint seaPaint','train wagon blocks robot rocket pinwheel','bun bear top ball sail'
  ],[[112,80],[176,92],[213,158]],[
    ['work','worktop',78,7,47,31,44],['case','shelf',9,135,18,24,56],['bench','table',8,31,31,40,38],
    ['seat','chair',59,53,21,20,31],['stool','chair',62,154,21,20,31],['train','table',135,141,48,40,31],
    ['chest','bench',171,8,56,34,29],['high','shelf',187,1,28,13,64]
  ],workshop,{
    startAt:[120,196],cat:[72,164,31],
    cabinets:[['Workbench',48,5,113,35,43,false,2,'wall'],['Toy chest',171,7,57,36,28,false,1]],
    solids:[[48,5,113,35],[169,5,61,40],[6,28,36,87],[4,128,28,70,83,10],[9,4,20,21],[57,51,26,24,31,10],[93,138,95,50,31,24],[60,152,26,24,31,24]],
    dirt:'scrap dust paint dust yarn paint leaf scrap dust paint',
    dots:[[55,91],[118,102],[195,64],[145,72],[206,131],[155,162,31],[67,191],[95,130],[154,125],[75,117],[111,63],[178,97],[198,24,29],[116,188],[53,145],[23,53,38]]
  })
}
