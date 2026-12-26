import {ink,dark,cream,white,oak,walnut,milk,birch,blush,blue,pine,honey,lilac,green,tint,random} from './pixel.js'
import {plan,mat,floorPlant,tallLight,roundTable,vase,orb,pillow,pennant,nightSky} from './shared.js'
import {rug,poster,stringLight,hanging,windowArt,mirror} from './room.js'
import {plant,pot,ivy,leaf,frame,bookRow,stack,clock,lamp,mug} from './props.js'
import {grain,contact,shelf,stool,legs,desk,bookcase,dresser} from './furniture.js'
import {cabinet,table,canister,plates,bowl,cutlery,bottle,runner,tileWall} from './kitchen.js'
import {define,folded,generic} from './items.js'

import {drawChest,drawerAreas} from './layouts.js'
import {towels,lotion} from './bath.js'
import {scissors,scrolls} from './creative.js'
import {socks} from './items.js'

const fabrics=[lilac,honey,blush,pine,blue,milk]
function spools(p,x,y){
  for(const [i,j,P] of [[0,-6,honey],[-5,0,pine],[5,1,blush]]){
    p.oval(x+i,y+j-2,5,2,oak[0],ink)
    p.rect(x+i-4,y+j-14,9,12,P[1],ink)
    for(let k=0;k<5;k++)p.line(x+i-3,y+j-4-k*2,x+i+3,y+j-6-k*2,P[0])
    p.oval(x+i,y+j-14,5,2,birch[0],ink);p.dot(x+i-1,y+j-14,walnut[3],3,1)
  }
}
function yarn(p,x,y,P=blush){
  p.path([x+5,y-3,x+12,y-4,x+14,y-1,x+10,y+1,x+4,y],P[2],2)
  p.line(x-8,y-2,x+7,y-26,ink,2);p.line(x-7,y-2,x+8,y-26,oak[0])
  p.oval(x+8,y-26,2,2,oak[1],ink)
  p.oval(x,y-10,10,10,P[1],ink)
  for(let i=0;i<5;i++)p.line(x-7+i*3,y-6+i,x-1+i*2,y-17+i,P[2],1)
  p.path([x-8,y-13,x-1,y-18,x+3,y-18],P[0],2)
  p.path([x-8,y-6,x-4,y-12,x+4,y-16],P[0])
}
function slippers(p,x,y,P=honey){
  for(const i of [-6,6]){
    p.oval(x+i,y-7,6,8,P[1],ink)
    p.oval(x+i,y-9,4,5,P[2])
    p.oval(x+i,y-5,6,5,P[0],ink)
    p.flower(x+i-1,y-6,white,P[2],2)
  }
}
function hat(p,x,y,P=honey){
  p.oval(x,y-5,16,6,P[0],ink)
  p.oval(x,y-6,13,4,P[0],P[1])
  p.oval(x,y-11,10,8,P[1],ink)
  p.oval(x-1,y-13,8,5,P[0]);p.oval(x,y-9,10,3,blush[1],dark)
  p.flower(x-8,y-11,white,honey[1],2)
}
function denim(p,x,y,P=blue){
  p.at(x,y-5,()=>{
    p.block(-9,-6,0,19,12,4,P);p.block(-9,-6,4,19,12,4,P)
    p.edge([-3,-5,8],[-3,6,8],honey[0],1,2)
    p.front(-7,6,5,6,3,P[0],P[3]);p.front(4,6,5,4,3,P[0],P[3])
    p.path([-2,-11,3,-9,5,-10,5,-12,0,-14,-2,-11],P[3])
  })
}
function purse(p,x,y,P=blush){
  p.oval(x,y-17,7,8,P[1],ink)
  p.oval(x,y-16,5,6,cream,P[2])
  p.round(x-12,y-17,25,17,P[1],ink,3)
  p.round(x-11,y-16,23,8,P[0],P[3])
  p.rect(x-3,y-12,7,7,honey[1],ink);p.dot(x-1,y-11,cream,3)
  p.dot(x-9,y-7,P[2],2,5)
}
function iron(p,x,y,Q=pine){
  p.round(x-5,y-18,15,11,Q[1],ink)
  p.round(x-2,y-15,9,6,milk[0],ink)
  p.poly([x-14,y-4,x-2,y-11,x+10,y-13,x+12,y-4,x+8,y,x-11,y],milk[0],ink)
  p.path([x-11,y-4,x+2,y-9,x+9,y-9,x+10,y-4,x-9,y-4],Q[1],2)
  p.line(x-11,y-2,x+9,y-2,blue[2],2)
  p.dot(x+4,y-12,blush[1],4,2)
}
export function hamper(p,x,y,Q=oak,r=17){
  p.poly([x-r,y-r,x-r+3,y-4,x+r-3,y-4,x+r,y-r],Q[1],ink)
  p.oval(x,y-4,r-3,4,Q[1],ink)
  p.oval(x,y-7,r-3,4,Q[1])
  for(let j=-r+3;j<r-3;j+=4)p.line(x+j,y-r,x+j*.8,y-3,Q[2],2)
  for(let j=0;j<3;j++)p.line(x-r+3,y-5-j*4,x+r-3,y-5-j*4,Q[0])
  p.oval(x,y-r,r,6,Q[0],ink);p.oval(x,y-r,r-3,4,Q[3])
  for(const s of [-1,1])p.oval(x+s*r*.37,y-r-3,r*.46,5,s<0?milk[0]:pine[0],ink)
  p.round(x-4,y-r-6,10,16,blush[0],ink)
  p.line(x-3,y-r+6,x+4,y-r+6,white,2)
}
const fabric='drawer shelf bed chair bench table'
define('yarn','Rose yarn',[15,13],generic,'plush',yarn)
define('yarnMint','Mint yarn',[15,13],generic,'plush',(p,x,y)=>yarn(p,x,y,pine))
define('thread','Spools of thread',[14,12],generic,'wood',spools)
define('slippers','Daisy slippers',[17,14],fabric,'soft',slippers)
define('pjs','Pajamas',[16,12],fabric,'soft',(p,x,y)=>folded(p,x,y,lilac))
define('tee','Cotton tee',[16,12],fabric,'soft',(p,x,y)=>folded(p,x,y,honey))
define('stockings','Wool socks',[14,10],fabric,'soft',(p,x,y)=>socks(p,x,y,pine))
define('hat','Sun hat',[19,15],fabric,'soft',hat)
define('purse','Small handbag',[19,12],generic,'soft',purse)
define('denim','Blue jeans',[19,12],fabric,'plush',denim)
define('quilt','Fabric rolls',[15,12],generic,'unpack',(p,x,y)=>scrolls(p,x,y,pine))
define('iron','Steam iron',[18,12],generic,'wood',iron)
define('hamper','Laundry basket',[22,17],'bench table counter','plush',(p,x,y)=>hamper(p,x,y,oak,14))
define('suds','Detergent',[14,11],generic,'wood',(p,x,y)=>lotion(p,x,y,honey,1))
define('clips','Clothespins',[13,10],generic,'wood',(p,x,y)=>{
  for(let i=-1;i<2;i++){p.line(x+i*5-3,y-13,x+i*5+1,y-4,walnut[2],4);p.line(x+i*5-2,y-12,x+i*5+2,y-3,birch[0],2);p.dot(x+5*i,y-7,ink,2)}
})

function stitch(p,x,z,h){
  p.block(x,z,h,37,22,5,milk)
  p.block(x+25,z+3,h+5,11,15,20,pine)
  p.block(x+4,z+4,h+22,31,13,9,pine)
  p.block(x+4,z+5,h+16,8,11,10,pine)
  p.block(x+25,z+7,h+31,4,4,7,blush)
  p.edge([x+8,z+11,h+6],[x+8,z+11,h+17],ink,2)
  p.oval(...p.pt(x+30,z+18,h+17),4,4,cream,ink)
  p.flower(...p.pt(x+17,z+17,h+26),milk[0],honey[1],2)
  p.top(x,z+8,h+6,23,14,lilac[0],ink)
  p.front(x,z+22,h-11,23,17,lilac[1],ink)
  for(let i=0;i<3;i++)p.flower(...p.pt(x+3+i*7,z+22,h-6),cream,blush[1],2)
}
export function rack(p,x,z,w,h=89){
  p.block(x,z,2,w,29,7,birch)
  p.block(x,z,7,4,28,h-5,oak)
  p.block(x+4,z+2,6,w-6,3,h-7,walnut)
  p.edge([x+3,z+16,h-14],[x+w-3,z+16,h-14],ink,4)
  p.edge([x+4,z+16,h-13],[x+w-4,z+16,h-13],honey[0],2)
  for(let i=0;i<Math.floor((w-10)/10);i++){
    const [u,v]=p.pt(x+12+i*10,z+16,h-12)
    const Q=fabrics[(i+3)%6]
    p.at(u,v,()=>{
      const n=36+(i%3)*7
      p.path([-2,3,-1,-1,3,-1,3,2,0,7,-8,11,8,11,0,7],oak[0])
      p.poly([-4,8,-10,12,-13,25,-9,27,-6,24,-7,n,7,n+3,5,22,10,23,11,18,7,11,3,9],Q[1],ink)
      p.path([-6,13,-5,24,-5,n-3],Q[0],2)
      p.path([-4,9,0,13,4,9],Q[2],2)
      p.line(2,17,3,n-3,Q[2])
      if(i%3===1)p.flower(-3,18,white,honey[2],2)
    })
  }
  p.block(x+w-4,z,6,5,29,h-3,oak)
  p.block(x-1,z-1,h,w+3,32,5,birch)
}
function sewingRoom(l,add,image){
  const t=l.t
  add(3,p=>{
    windowArt(p,t,image,15,78,57,67,l.view)
    mirror(p,179,83,t.wall)
    stringLight(p,false,123,237,127,11)
    hanging(p,104,129,17)
    poster(p,220,59,15,25,1)
    poster(p,134,64,19,25,2)
  })
  add(4,p=>{
    rug(p,118,120,76,t.cloth)
    for(const b of l.solids)contact(p,...b.slice(0,4))
  })
  add(11,p=>{
    rack(p,39,4,82)
    hat(p,...p.pt(58,15,94))
    plant(p,...p.pt(103,18,94),8,0,blush)
    ivy(p,...p.pt(108,28,94),31)
    dresser(p,t,138,4,88)
    p.mirror(()=>table(p,30,4,68,34,41,birch))
    p.mirror(()=>stitch(p,51,10,41))
    stool(p,t,45,49)
    bookcase(p,t,4,122,28,69,80)
    p.mirror(()=>p.block(143,6,28,43,22,3,birch))
    for(let i=0;i<3;i++)folded(p,...p.pt(19,155,32+i*9),fabrics[i+1])
  })
  add(26,p=>{
    table(p,56,155,85,43,34,birch,t.rug)
    spools(p,...p.pt(64,179,35))
    scissors(p,...p.pt(71,164,36))
    pillow(p,...p.pt(129,179,35),milk,0)
  })
}
export function sewing(){
  const chest=drawChest(138,4,88)
  return plan('Button Box','Sewing kit|Delicates|Wardrobe',[
    'thread yarn scissors quilt yarnMint journal','braTeal thongPeach braLilac thongBlue socks pjs','denim tee purse slippers hat knit'
  ],[[80,113],[140,98],[195,150]],[
    ['top','dresser',159,6,64,27,48],['seat','chair',47,51,22,20,31],['head','shelf',73,6,19,25,94],
    ['shelf','shelf',8,129,18,22,56],['work','table',83,158,31,37,35],...drawerAreas(chest)
  ],sewingRoom,{
    chest,cat:[55,62,31],solids:[[39,4,82,29],[136,3,92,32],[4,30,34,68],[45,49,26,24,31,11],[4,122,28,69,85,11],[56,155,85,43,35,26]],
    dirt:'yarn scrap yarn dust yarn scrap leaf dust yarn scrap',
    dots:[[51,139],[101,129],[159,79],[184,167],[95,170,35],[56,84],[131,136],[217,113],[187,19,48],[86,64],[149,175],[51,105],[112,134],[153,99],[211,74],[92,187,35]]
  })
}

function washer(p,x,z,Q=pine,door=true){
  p.block(x,z,1,50,38,53,milk)
  p.block(x,z,1,50,38,4,Q)
  p.front(x+2,z+38,6,46,33,milk[0],milk[2])
  p.front(x+3,z+38,42,44,9,Q[0],Q[3])
  p.front(x+6,z+38,44,14,5,blue[3],ink)
  for(const i of [8,12,15])p.dot(...p.pt(x+i,z+38,48),pine[4],2,3)
  for(const i of [25,30,39])p.oval(...p.pt(x+i,z+39,46),i===39?4:2,i===39?4:2,cream,ink)
  const [a,b]=p.pt(x+24,z+39,23)
  for(let i=0;i<5;i++){
    const r=18-i*2
    for(let j=-r;j<=r;j++){
      const h=Math.sqrt(Math.max(0,r*r-j*j))
      p.line(a+j,b-h+j/2,a+j,b+h+j/2,[ink,milk[2],Q[0],blue[3],blue[2]][i])
    }
  }
  if(door){
    p.oval(a-6,b,4,4,blush[1]);p.oval(a+1,b+6,6,5,milk[0])
    for(let i=0;i<6;i++)p.oval(a-5+i*2,b+1+Math.sin(i)*3+i,2,2,white,pine[0])
  }
  p.path([a-8,b-7,a-4,b-10,a-2,b-10],blue[0],2)
}
function lineDry(p,from,n,h){
  const c=j=>h-9*Math.sin(j*Math.PI/(n*16))
  for(let j=0;j<n*16;j++)p.edge([from+j,0,c(j)],[from+j+1,0,c(j+1)],dark)
  for(let j=0;j<n;j++){
    const x=from+j*16,y=c(j*16),P=fabrics[j%6]
    p.front(x,0,y-21,13,22,P[0],ink)
    p.front(x+1,0,y-19,11,3,P[1])
    p.edge([x+10,0,y-16],[x+10,0,y-2],P[1])
    if(j%3===0)p.heart(...p.pt(x+6,0,y-9),P[3])
    for(const k of [2,10])p.edge([x+k,1,y-3],[x+k,1,y+4],oak[2],2)
  }
}
function laundryRoom(l,add,image){
  const t=l.t
  add(3,p=>{
    tileWall(p,1,237,28,55,t.trim)
    lineDry(p,16,7,122)
    windowArt(p,t,image,28,118,53,68,l.view)
    poster(p,180,63,31,39,1,true)
    stringLight(p,true,134,200,121,12)
    hanging(p,21,126,24)
  })
  add(4,p=>{
    runner(p,56,60,127,37,t.cloth)
    mat(p,72,129,104,63,t.rug,milk,0)
    for(const b of l.solids)contact(p,...b.slice(0,4))
  })
  add(10,p=>{
    p.mirror(()=>cabinet(p,33,4,99,36,41,t.trim,milk,4))
    p.mirror(()=>p.block(47,7,42,39,30,2,blue))
    p.mirror(()=>p.top(50,10,44,33,24,blue[3],ink))
    p.path([-58,-14,-58,-34,-66,-38,-71,-36,-71,-30],ink,5)
    p.path([-57,-13,-57,-33,-65,-37,-70,-35,-70,-29],blue[0],3)
    washer(p,48,5,pine);washer(p,99,5,blush,false)
    p.block(46,3,54,105,42,5,birch)
    towels(p,...p.pt(62,24,59),pine)
    plant(p,...p.pt(135,14,59),8,1,milk)
    cabinet(p,165,5,58,36,42,t.wall,birch,2)
    shelf(p,t,156,91,73,16)
    floorPlant(p,22,179,14,honey)
    hamper(p,...p.pt(49,190),oak,20)
  })
  add(25,p=>{
    table(p,132,148,78,39,34,milk)
    stool(p,t,96,160)
    iron(p,...p.pt(190,166,35))
    p.top(182,149,34,15,37,t.cloth[1],ink)
    p.front(182,187,9,15,25,t.cloth[1],dark)
    p.edge([184,187,12],[195,187,12],cream,2)
  })
}
export function laundry(){
  return plan('Wash Day','Clean clothes|Laundry supplies|Linen',[
    'socks stockings pjs tee denim','iron suds clips hamper pump','towels linen towelsBlue knit throw'
  ],[[81,83],[163,99],[64,143]],[
    ['machines','counter',79,6,42,36,59],['fold','counter',166,7,55,32,43],['side','counter',7,88,29,41,42],
    ['shelf','shelf',176,1,32,14,91],['iron','table',134,150,46,34,34],['stool','chair',97,161,22,20,31]
  ],laundryRoom,{
    cabinets:[['Laundry cupboard',33,4,99,36,41,true],['Towel cabinet',165,5,58,36,42,false,2,'wall']],
    tile:true,cat:[108,171,31],startAt:[127,194],
    solids:[[4,33,36,99],[46,3,105,42],[165,5,58,36],[7,165,31,30,43,10],[35,174,29,29,26,10],[132,148,78,39,34,25],[96,160,26,24,31,25]],
    dirt:'water yarn dust scrap water yarn water dust leaf water',
    dots:[[120,71],[215,117],[146,130],[59,116],[26,107,42],[103,126],[202,69],[84,180],[155,164,34],[94,18,59],[58,80],[193,25,43],[150,98],[77,148],[151,195],[182,126]]
  })
}
