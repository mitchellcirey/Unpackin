import { ink, dark, oak, walnut, birch, blush, pine, honey, milk, green, blue, cream, white, tint, lilac, random } from './pixel.js'
import { plant, pot, lamp, ivy, bookRow, stack, mug, clock } from './props.js'
import { windowArt,poster,stringLight,hanging } from './room.js'
import { legs,grain,contact,shelf,stool } from './furniture.js'
import { define, folded } from './items.js'
import { packs,area } from './layouts.js'

export function canister(p,x,y,P=honey,h=17,kind=0){
  p.oval(x,y-2,7,3,P[2],ink)
  p.rect(x-7,y-h,15,h-2,P[1])
  p.dot(x-7,y-h,ink,1,h-2)
  p.dot(x+7,y-h,ink,1,h-2)
  p.dot(x+4,y-h,P[2],3,h-2)
  p.dot(x-5,y-h+1,P[0],2,h-2)
  p.oval(x,y-h,7,3,P[0],ink)
  p.round(x-5,y-h+3,10,h-6,cream,kind===1?P[2]:null,1)
  if(kind===0)p.heart(x,y-h/2,P[2])
  if(kind===1)p.flower(x-1,y-h/2,P[2],honey[1],1)
  if(kind===2){p.oval(x-1,y-h/2,2,3,walnut[3]);p.line(x-2,y-h/2-2,x,y-h/2+2,oak[1])}
  p.line(x-4,y-h-1,x+1,y-h-1,white)
}
export function plates(p,x,y,P=blue,n=4){
  for(let i=0;i<n;i++){
    const v=y-3*i-2
    p.oval(x,v,12,5,P[1],ink)
    p.oval(x,v-2,12,5,milk[0],P[3])
  }
  p.oval(x,y-3*n-1,9,3,milk[1],P[1])
  p.oval(x,y-3*n-1,7,2,white)
}
export function bowl(p,x,y,P=blue){
  p.oval(x,y-2,6,2,P[0],ink)
  p.poly([x-12,y-10,x-10,y-4,x-6,y-1,x+6,y-1,x+10,y-4,x+12,y-10],P[1],ink)
  p.line(x-9,y-7,x-6,y-3,P[0],2)
  p.line(x+8,y-7,x+5,y-3,P[2],2)
  p.oval(x,y-10,12,5,cream,ink)
  p.oval(x,y-10,10,3,P[1])
  p.oval(x,y-9,8,2,P[0])
  p.dot(x-5,y-14,white,8,1)
}
export function fruit(p,x,y,P=honey){
  bowl(p,x,y,P)
  for(const [u,v,Q] of [[-4,-13,blush],[3,-16,honey],[6,-10,green],[-2,-9,honey],[-7,-11,green]]){
    p.oval(x+u,y+v,4,4,Q[1],Q[3])
    p.dot(x+u-2,y+v-2,Q[0],2)
    p.line(x+u,y+v-3,x+u-1,y+v-6,walnut[3])
    p.dot(x+u,y+v-6,green[3],3,2)
  }
}
export function kettle(p,x,y,P=blush){
  const a=[x-7,y-13,x-8,y-21,x-5,y-26,x+4,y-26,x+7,y-23,x+8,y-15]
  p.path(a,ink,4);p.path(a.map(q=>q+1),oak[0],2)
  p.poly([x-6,y-4,x-13,y-9,x-16,y-16,x-10,y-18,x-7,y-12,x-3,y-10],P[0],ink)
  p.line(x-15,y-16,x-11,y-17,P[3],2)
  p.oval(x,y-8,11,9,P[2],ink)
  p.oval(x-1,y-9,9,7,P[1])
  p.oval(x-4,y-10,4,5,P[0])
  p.oval(x,y-15,8,3,P[0],ink)
  p.oval(x,y-19,3,2,walnut[2],ink)
  p.flower(x-1,y-7,white,honey[0],2)
}
export function stockpot(p,x,y,P=pine){
  p.round(x-17,y-14,34,7,P[1],ink)
  p.oval(x,y-4,13,5,P[2],ink)
  p.rect(x-13,y-15,27,13,P[1],ink)
  p.oval(x,y-6,12,4,P[1])
  p.dot(x-10,y-13,P[0],3,9)
  p.dot(x+7,y-13,P[2],5,9)
  p.oval(x,y-15,14,6,P[0],ink)
  p.oval(x,y-16,11,4,P[1],P[2])
  p.oval(x,y-18,4,3,walnut[2],ink)
  p.dot(x-2,y-20,oak[0],4,1)
  p.line(x-9,y-13,x-4,y-12,cream)
}
export function toaster(p,x,y,P=blush){
  p.at(x,y-3,()=>{
    p.block(-11,-7,0,22,14,3,walnut)
    p.block(-11,-7,3,22,14,13,P)
    p.top(-9,-5,16,18,4,ink)
    p.top(-9,1,16,18,4,ink)
    for(const i of [-2,4]){
      p.front(-7,i,16,14,7,oak[0],walnut[3])
      p.front(-5,i,17,10,5,cream)
      p.top(-7,i-2,23,14,2,oak[1],walnut[3])
    }
    p.side(11,-2,5,4,9,P[3])
    p.oval(14,-2,3,2,cream,ink)
    p.flower(-7,-6,cream,honey[1],1)
  })
}
export function cutlery(p,x,y,P=blue){
  for(let i=-2;i<=2;i++){
    const u=x+i*4,v=y-25+i%2*3
    p.line(x+i,y-7,u,v,walnut[3],2)
    if(i<0)p.oval(u,v,3,4,oak[0],ink)
    else{
      p.rect(u-2,v-2,6,7,i===1?pine[0]:milk[1],ink)
      p.dot(u,v-1,dark,1,4)
    }
  }
  pot(p,x,y,7,P,11)
  p.flower(x,y-6,cream,honey[1])
}
export function bread(p,x,y){
  p.at(x,y,()=>{
    p.oval(0,-4,15,6,oak[1],walnut[3])
    p.oval(0,-6,15,6,cream,dark)
    p.oval(-1,-9,12,7,oak[2],ink)
    p.oval(-2,-11,11,5,honey[1])
    for(let i=-1;i<=1;i++)p.path([i*5-4,-15,i*5-2,-13,i*5-1,-10],milk[0],2)
    p.line(-10,-8,6,-5,oak[1])
  })
}
export function biscuits(p,x,y){
  plates(p,x,y,blush,1)
  for(const [u,v] of [[6,-7],[-5,-7],[0,-10],[1,-5]]){
    p.oval(x+u,y+v,5,3,oak[0],walnut[3]);p.dot(x+u-3,y+v-1,walnut[1],2)
    p.dot(x+u+2,y+v-1,walnut[2]);p.dot(x+u+1,y+v+1,walnut[1])
  }
}
export function bottle(p,x,y,P=pine,s=0){
  p.round(x-4,y-18,10,18,P[1],ink,2)
  p.rect(x-2,y-24,6,10,P[1],ink)
  p.dot(x-1,y-17,P[1],4,5)
  p.rect(x-3,y-25,8,5,oak[1],ink)
  p.dot(x+3,y-15,P[2],2,12)
  p.dot(x-3,y-15,P[0],1,12)
  p.round(x-3,y-13,7,9,cream)
  if(s)p.heart(x,y-8,blush[1])
  else p.flower(x,y-9,P[2],honey[1])
}
const counter='counter table shelf',pantry='shelf counter table'
define('kettle','Cherry kettle',[20,16],'hob counter table','cup',kettle)
define('pot','Soup pot',[22,17],'hob counter table','wood',stockpot)
define('plates','Blue plates',[18,15],pantry,'cup',plates)
define('lemons','Fruit bowl',[19,16],'table counter','wood',fruit)
define('bowl','Mixing bowl',[17,14],counter,'cup',(p,x,y)=>bowl(p,x,y,pine))
define('toaster','Toaster',[22,15],'counter table','wood',toaster)
define('cutlery','Utensil crock',[12,11],counter,'cup',cutlery)
define('croissant','Milk bread',[22,15],'table counter','plush',bread)
define('coffee','Coffee tin',[12,12],pantry,'wood',(p,x,y)=>canister(p,x,y,walnut,17,2))
define('jam','Berry jam',[12,12],pantry,'cup',(p,x,y)=>canister(p,x,y,blush,14))
define('sugar','Sugar jar',[12,12],pantry,'cup',(p,x,y)=>canister(p,x,y,pine,17,1))
define('oil','Olive oil',[9,8],pantry,'cup',(p,x,y)=>bottle(p,x,y,green))
define('cookies','Chocolate cookies',[18,15],'table counter','cup',biscuits)
define('heartCup','Heart mug',[12,11],counter,'cup',(p,x,y)=>mug(p,x,y,milk,1))
define('towel','Tea towel',[17,12],counter,'soft',(p,x,y)=>folded(p,x,y,honey))
define('basil','Basil plant',[12,12],'sill counter table shelf','cup',(p,x,y)=>plant(p,x,y,7,0,honey,16))
define('recipes','Recipe books',[16,12],pantry,'plush',(p,x,y)=>stack(p,x,y,2,3))

export function cabinet(p,x,z,w,d,h,Q=pine,P=milk,n=3){
  p.block(x+1,z+1,0,w-2,d-3,6,walnut)
  p.block(x,z,5,w,d,h-8,Q)
  const span=w/n
  for(let j=0;j<n;j++){
    const a=x+j*span
    p.front(a+1,z+d,7,span-2,h-12,Q[1],ink)
    p.front(a+4,z+d,10,span-8,h-18,Q[1],Q[3])
    p.edge([a+4,z+d,10],[a+span-4,z+d,10],Q[0])
    p.edge([a+4,z+d,10],[a+4,z+d,h-9],Q[0])
    const [u,v]=p.pt(a+span*(j%2?.29:.71),z+d,h-15)
    p.oval(u,v,3,3,honey[1],ink)
    p.dot(u-1,v-2,honey[0],2)
  }
  p.side(x+w,z+3,9,d-6,h-16,Q[2],Q[3])
  p.block(x-1,z-1,h-4,w+2,d+2,5,P)
}
export function sink(p,x,z,P=blue){
  const m=17
  p.at(...p.pt(x,z),()=>{
    p.top(-m,-12,0,34,24,P[2],ink)
    p.top(-m+2,-10,0,30,20,P[0],P[3])
    p.top(-m+4,-7,0,26,15,milk[0],P[1])
    p.oval(1,2,3,2,P[2],ink)
    p.oval(0,1,1,1,cream)
    for(let i of [-1,1]){
      const [xx,yy]=p.pt(i*9,-14,0)
      p.oval(xx,yy,4,2,P[1],ink)
      p.round(xx-3,yy-6,7,6,i===1?blush[1]:blue[0],ink)
    }
    const a=[14,-8,14,-21,11,-24,6,-23,2,-20,2,-15]
    p.path(a,ink,5)
    p.path(a.map(v=>v+1),P[1],3)
    p.path(a.map(v=>v+1),white,1)
    p.oval(4,-11,2,1,P[2],dark)
  })
}
export function table(p,x,z,w,d,h,P=birch,Q=null){
  legs(p,x+3,z+3,h-3,w-6,d-6,5,P)
  p.block(x+1,z+1,h-10,w-2,d-2,6,oak)
  p.block(x,z,h-5,w,d,5,P)
  grain(p,x,z,h,w,d,P)
  if(Q){
    const x1=x+w*.26,x2=x+w*.74
    p.top(x1,z,h,x2-x1,d,Q[0],dark)
    p.front(x1,z+d,h-14,x2-x1,14,Q[1],dark)
    for(let q=x1+1;q<x2-1;q+=7){
      p.top(q,z+1,h,3,d-2,Q[1])
      p.front(q,z+d,h-13,3,12,Q[2])
    }
    for(let j=3;j<d-2;j+=7)p.fade(.53,()=>p.top(x1+1,z+j,h,x2-x1-2,3,Q[2]))
    p.edge([x1,z+d,h-10],[x2,z+d,h-10],white)
    p.edge([x1,z+d,h-12],[x2,z+d,h-12],cream)
  }
}
export function oven(p,x,z,w=48){
  const P=milk
  p.block(x+1,z,0,w-2,37,4,walnut)
  p.block(x,z,3,w,37,39,P)
  p.block(x,z,41,w,37,4,blue)
  p.front(x+3,z+37,7,w-6,23,blue[2],ink)
  p.front(x+5,z+37,10,w-10,17,ink,blue[0])
  for(const h of [13,16,21])p.edge([x+6,z+37,h],[x+w-6,z+37,h],h===16?honey[1]:walnut[1])
  for(let i=0;i<4;i++){
    const [u,v]=p.pt(x+7+i*11,z+38,36)
    p.oval(u,v,3,4,pine[1],ink);p.dot(u-1,v-3,cream,1,3)
  }
  p.block(x+3,z+38,26,w-6,3,3,walnut)
  for(const i of [12,36])for(const j of [10,27]){
    const [u,v]=p.pt(x+i,z+j,45)
    p.oval(u,v,10,6,ink)
    p.oval(u,v,8,4,blue[1],blue[3])
    p.oval(u,v,5,3,dark,ink)
    p.oval(u,v,2,1,blue[0])
  }
  p.front(x+8,z+41,13,13,15,cream,dark)
  for(let i=0;i<3;i++)p.front(x+9+i*4,z+41,14,2,13,blush[1])
}
export function fridge(p,x,z,w,d,P=milk){
  p.block(x+2,z+1,0,w-4,d-2,6,walnut)
  p.block(x,z,4,w,d,96,P)
  for(const [b,h] of [[5,52],[58,40]]){
    p.block(x,z+d,b,w,4,h,P)
    p.edge([x+2,z+d+4,b+1],[x+2,z+d+4,b+h-1],P[0])
    p.block(x+5,z+d+4,b+(b===5?32:4),3,4,15,blush)
  }
  p.front(x+14,z+d+4,67,17,21,white,P[3])
  const [u,v]=p.pt(x+22,z+d+4,77)
  p.heart(u,v,blush[1])
  p.oval(u,v-10,2,2,blush[2],ink)
  p.line(u-4,v+5,u+4,v+9,pine[2])
  p.line(u-4,v+3,u+4,v+7,pine[2])
  p.flower(...p.pt(x+34,z+d+4,90),honey[1],walnut[2],2)
  p.star(...p.pt(x+13,z+d+4,40),pine[2],5)
  p.at(...p.pt(x+17,z+14,100),()=>plant(p,0,0,7,0,blush))
}
export function tileWall(p,x,w,h=43,height=42,Q=pine){
  const rows=Math.floor(height/8)
  for(let k=0;k<rows;k++){
    let j=x
    while(j<x+w){
      const n=Math.min(x+w-j,(j===x&&k%2)?7:14)
      p.front(j,0,h+k*8,n,8,((j+k)%6===0)?Q[0]:milk[0],Q[2])
      p.edge([j+1,0,h+8*k+7],[j+n-1,0,h+8*k+7],white)
      j+=n
    }
  }
}
export function runner(p,x,z,w,d,P){
  p.top(x,z,0,w,d,P[2],dark)
  p.top(x+2,z+2,0,w-4,d-4,P[0],P[1])
  for(const q of [4,7,w-5,w-8])p.edge([x+q,z+2],[x+q,z+d-2],P[1],2)
  for(let i=0;i<d;i+=3){
    p.edge([x-3,z+i],[x+1,z+i],cream,2)
    p.edge([x+w,z+i],[x+w+3,z+i],cream,2)
  }
  for(let i=12;i<w-6;i+=9)for(let j=6;j<d-2;j+=9){
    p.flower(...p.pt(x+i,z+j),P[1],cream)
  }
}
function paintKitchen(l,add,img){
  const t=l.t
  add(3,p=>{
    tileWall(p,0,195,39,51,t.trim)
    p.mirror(()=>tileWall(p,0,167,38,31,t.trim))
    windowArt(p,t,img,58,88,64,50,l.view)
    hanging(p,165,124,14)
    poster(p,171,61,32,42,0,true)
    stringLight(p,true,152,204,124,6)
    stringLight(p,false,38,181,129,8)
    p.block(77,0,99,28,16,26,t.trim)
    p.face([[77,16,110],[105,16,110],[115,26,91],[67,26,91]],t.trim[1],ink)
    p.face([[105,16,110],[105,0,110],[115,0,91],[115,26,91]],t.trim[2],ink)
    p.block(67,0,87,48,26,5,birch)
    p.oval(...p.pt(91,27,90),2,1,honey[0])
    p.at(...p.pt(130,1,108),()=>clock(p,0,0,blush))
  })
  add(4,p=>{
    runner(p,51,44,99,28,t.cloth)
    for(const params of [[4,5,38,151],[40,3,198,39],[26,127,76,50],[62,180,26,23]])contact(p,...params)
  })
  add(8,p=>{
    p.mirror(()=>cabinet(p,5,4,149,36,44,t.trim,milk,5))
    p.at(0,-45,()=>p.mirror(()=>sink(p,100,19)))
    plant(p,...p.pt(12,22,45),9,1,honey)
    canister(p,...p.pt(25,25,45),blush,14)
    cabinet(p,42,3,24,36,44,t.trim,milk,1)
    oven(p,67,3)
    cabinet(p,116,3,75,36,44,t.trim,milk,3)
    fridge(p,194,3,41,36,l.cycle%2?blush:milk)
    shelf(p,t,119,89,72,15)
    cutlery(p,...p.pt(48,13,45),blush)
    p.block(9,13,91,13,43,4,birch)
    p.at(...p.pt(19,23,96),()=>bookRow(p,0,0,4,-1,7))
    ivy(p,...p.pt(17,55,94),32)
  })
  add(24,p=>{
    table(p,28,129,77,48,36,birch,t.cloth)
    const [x,y]=p.pt(34,140,36)
    plant(p,x,y,6,1,milk)
  })
  add(33,p=>stool(p,t,65,178))
}
export function kitchen(){
  return {
    title:'Lemon Kitchen',tile:true,cat:[76,189,31],
    story:'The woman downstairs left a sack of lemons by my door. I took her half a pie and brought home a job.',
    labels:['Cookware','Pantry','Breakfast'],
    boxes:packs([['kettle','pot','plates','bowl','toaster','cutlery'],['jam','basil','sugar','oil','coffee','recipes'],['lemons','heartCup','towel','cookies','croissant','mug']],[[116,103],[174,79],[188,135]]),
    cabinets:[['Pantry',116,3,75,36,44],['Sink unit',5,4,149,36,44,true],['Spices',42,3,24,36,44],['Fridge',194,3,41,40,102,false,3,'fridge']],
    solids:[[4,5,36,147],[42,3,193,39],[28,129,77,48,36,24],[65,178,26,25,31,33]],
    areas:[
      area('breakfast','table',30,130,73,46,36,28,{block:[[29,130,14,18]]}),
      area('burners','hob',68,4,46,35,45),
      area('prep','counter',117,5,72,34,45),
      area('drain','counter',5,41,34,36,45),area('sill','counter',5,120,34,32,45),
      area('upper','shelf',140,1,33,14,89),
      area('seat','chair',67,179,21,20,31,35)
    ],paint:paintKitchen
  }
}
