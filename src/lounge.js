import { ink,dark,oak,walnut,birch,blush,pine,honey,milk,green,blue,cream,white,lilac } from './pixel.js'
import { plant,ivy,stack,bookRow,lamp,frame } from './props.js'
import { windowArt,poster,stringLight,hanging,rug } from './room.js'
import { legs,contact,shelf } from './furniture.js'
import { cabinet,table,canister,bottle } from './kitchen.js'
import { define,folded,radio } from './items.js'
import { plan,orb,pillow,tallLight,mat,vase,nightSky,roundTable,floorPlant } from './shared.js'

function popcorn(p,x,y){
  p.at(x,y,()=>{
    p.poly([-12,-19,12,-19,8,0,-8,0],cream,ink)
    for(let i=-2;i<=2;i++)p.line(i*5-1,-18,i*3,-3,blush[1],2)
    p.oval(0,-19,12,5,blush[2],ink)
    for(let i=0;i<13;i++)p.oval(Math.cos(2.3*i)*(4+i*.43),-19-i%4*2,3,3,i%2?cream:honey[0],honey[2])
    p.oval(0,-10,5,4,honey[0],dark)
    p.star(0,-10,blush[2],3)
  })
}
function gadget(p,x,y,P=blue){
  p.at(x,y-2,()=>{
    p.block(-5,-10,0,10,20,4,P)
    for(let j=-6;j<8;j+=4)for(let i=-2;i<=2;i+=4)
      p.dot(...p.pt(i-1,j,5),j===-6?blush[2]:ink,2)
  })
}
export function consolePad(p,x,y,P=blue){
  p.at(x,y,()=>{
    p.round(-11,-13,22,10,P[1],ink,4)
    for(const i of [-1,1]){
      p.oval(i*10,-6,5,6,P[0],ink)
      p.oval(i*9,-8,6,5,P[0],ink)
      p.dot(i*6-2,-11,P[0],5,7)
    }
    p.line(-12,-8,-7,-8,ink,2);p.line(-9,-11,-9,-6,ink,2)
    p.dot(7,-8,blush[2],3);p.dot(10,-10,'#388779',3)
    p.dot(-2,-8,P[3],4,2)
  })
}
export function candle(p,x,y,P=blush){
  p.oval(x,y-1,9,3,cream,ink)
  p.round(x-5,y-15,11,15,P[1],ink,2)
  p.dot(x-3,y-13,P[0],2,11)
  p.oval(x,y-15,5,2,cream,dark)
  p.line(x,y-15,x,y-20,ink)
  p.oval(x,y-22,3,4,honey[0],honey[2]);p.dot(x-1,y-23,white,2,3)
}
export function caseFilm(p,x,y,P=lilac){
  p.at(x,y,()=>{
    p.block(-7,-6,0,14,12,6,P)
    p.edge([-5,6,3],[5,6,3],cream)
    p.top(-6,-5,6,9,10,milk[0],dark)
    p.oval(0,-6,4,2,P[2])
    p.dot(-1,-7,P[4],2)
  })
}
function coral(p,x,y){
  p.at(x,y,()=>{
    p.poly([-8,0,-14,-9,-9,-14,-5,-17,0,-18,6,-16,11,-13,14,-7,7,0],blush[0],ink)
    for(let i=-2;i<=2;i++)p.line(i*5,-14+Math.abs(i)*2,i*2,-2,blush[1],2)
    p.oval(0,0,7,2,cream,dark)
    p.oval(0,-1,3,3,white,'#eaaa92')
  })
}
const top='table counter shelf desk',seat='sofa chair bed bench'
define('popcorn','Popcorn',[16,14],top,'plush',popcorn)
define('remote','TV remote',[10,20],top+' sofa','click',gadget)
define('pad','Controller',[18,12],top+' sofa','wood',consolePad)
define('throw','Knitted throw',[17,14],seat,'soft',(p,x,y)=>folded(p,x,y,lilac))
define('cushion','Heart cushion',[19,15],seat,'plush',(p,x,y)=>pillow(p,x,y,blush))
define('star','Star cushion',[20,14],seat,'plush',(p,x,y)=>pillow(p,x,y,blue,2))
define('daisies','Daisy cushion',[19,15],seat,'soft',(p,x,y)=>pillow(p,x,y,honey,1))
define('candle','Citrus candle',[12,11],top,'cup',candle)
define('movie','Home movie',[14,12],top,'wood',caseFilm)
define('shell','Pearl shell',[16,12],top,'cup',coral)
define('vase','Glazed vase',[14,12],top,'cup',vase)
define('soda','Ginger ale',[9,9],top,'cup',(p,x,y)=>bottle(p,x,y,honey,1))
define('ball','Beach ball',[19,18],'sofa mat','soft',(p,x,y)=>orb(p,x,y,pine,13))

export function sofa(p,x,z,w,d,P,back=true){
  legs(p,x+4,z+4,14,w-8,d-8,5,walnut)
  p.block(x,z,7,w,d,15,P)
  if(back){
    p.block(x+2,z,18,w-4,13,37,P)
    for(let i=0;i<3;i++){
      const a=x+6+i*(w-12)/3,b=(w-12)/3-1
      p.block(a,z+2,22,b,13,31,P,P[3])
      p.edge([a+2,z+15,51],[a+b-2,z+15,51],P[0],2)
      p.edge([a+1,z+15,24],[a+b-1,z+15,24],P[2],3)
      p.oval(...p.pt(a+b/2,z+15,41),2,2,P[0],P[2])
    }
  }
  for(let i=0;i<3;i++){
    const a=x+10+i*(w-20)/3,b=(w-20)/3-1
    p.block(a,z+14,20,b,d-13,9,P,P[3])
    p.edge([a+2,z+d,26],[a+b-2,z+d,26],P[4])
    p.edge([a+2,z+16,29],[a+2,z+d-2,29],P[1])
  }
  for(let i of [x,x+w-10]){
    p.block(i,z+4,14,10,d-3,23,P)
    p.block(i-1,z+3,35,12,d,4,P)
    p.edge([i+1,z+d+3,36],[i+10,z+d+3,36],P[0])
  }
}
export function television(p,x,z,h,w=72,d=46){
  const P=['#b699a2','#76536b','#473750','#3c2c48','#dcb5a6']
  p.block(x+15,z,h,w-30,14,4,P)
  p.block(x+w/2-4,z+5,h+3,8,5,12,P)
  p.block(x,z+2,h+8,w,7,d,P)
  p.front(x+2,z+9,h+10,w-4,d-4,'#46344e',ink)
  p.at(...p.pt(0,z+9),()=>nightSky(p,x+4,h+14,w-8,d-8,1))
  p.dot(...p.pt(x+w-6,z+9,h+11),green[0],2)
}
export function speaker(p,x,z,h,w=17,Q=walnut){
  p.block(x,z,h,w,15,32,Q)
  p.front(x+1,z+15,h+1,w-2,30,'#483747',ink)
  for(const [b,r] of [[10,6],[24,4]]){
    const [u,v]=p.pt(x+w/2,z+15,h+b)
    p.oval(u,v,r,r+1,blue[3],Q[0])
    p.oval(u,v,Math.floor(r/2),Math.floor(r/2)+1,ink,dark)
    p.dot(u-1,v-2,blue[0])
  }
}
function loungeScene(l,add,img){
  const t=l.t,P=l.cycle%2?lilac:pine
  add(3,p=>{
    windowArt(p,t,img,45,98,68,51,l.view)
    poster(p,164,76,34,39,1,true)
    stringLight(p,true,4,196,130,10)
    stringLight(p,false,8,224,129,9)
    poster(p,43,73,31,39,0)
    poster(p,178,72,36,38,1)
    hanging(p,23,119,24)
  })
  add(4,p=>{
    mat(p,61,60,125,102,t.rug,honey,1)
    contact(p,5,46,46,137)
    contact(p,65,6,123,33)
    contact(p,90,89,54,33)
  })
  add(9,p=>{
    tallLight(p,20,21,honey,81)
    cabinet(p,66,5,122,31,32,t.wall,birch,4)
    television(p,92,8,33,72,48)
    for(const k of [68,168])speaker(p,k,12,33,17,walnut)
    floorPlant(p,215,33,15,blush,2)
    p.mirror(()=>sofa(p,47,5,134,44,P))
    pillow(p,...p.pt(30,67,29),milk,1)
    pillow(p,...p.pt(30,153,29),honey,2)
  })
  add(23,p=>{
    table(p,84,87,55,35,24,walnut)
    roundTable(p,53,184,32,23)
    lamp(p,...p.pt(52,183,32),blush)
  })
}
export function lounge(){
  return plan('Movie Lounge','Movie night|Cushions|Favorites',[
    'popcorn pad movie remote soda cookies',
    'cushion throw bear star shell',
    'pothos radio photo books candle mug'
  ],[[167,73],[196,122],[143,161]],[['sofa','sofa',22,80,27,61,29],['loungeTable','table',86,89,51,31,24],['tv','counter',89,23,75,13,33],['extra','table',42,175,22,19,32,21,{block:[[46,177,14,14]]}]],loungeScene,{
    cabinets:[['TV cupboard',66,5,122,31,32,false,2,'wall']],
    solids:[[5,47,50,137],[66,5,122,31],[84,87,55,35,24,23],[198,16,35,35],[10,8,20,24],[36,168,34,32,32,23]],
    cat:[34,106,30],dirt:'bits wrapper coffee confetti scrap dust bits water paw leaf',
    dots:[[132,173],[169,111],[95,146],[86,77],[216,96],[145,55],[60,126],[203,166],[120,101,24],[70,168],[101,96,24],[157,147],[165,185],[210,70],[180,49],[75,110]]
  })
}
