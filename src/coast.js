import {ink,dark,cream,white,oak,walnut,milk,birch,blush,blue,pine,honey,lilac,green,tint,random} from './pixel.js'
import {plan,mat,floorPlant,tallLight,roundTable,vase,orb,pillow,pennant,nightSky} from './shared.js'
import {rug,poster,stringLight,hanging,windowArt,mirror} from './room.js'
import {plant,pot,ivy,leaf,frame,bookRow,stack,clock,lamp,mug} from './props.js'
import {grain,contact,shelf,stool,legs,desk,bookcase,dresser} from './furniture.js'
import {cabinet,table,canister,plates,bowl,cutlery,bottle,runner,tileWall} from './kitchen.js'
import {define,folded,generic} from './items.js'

import {sofa} from './lounge.js'
import {bloom} from './creative.js'
import {hamper} from './clothes.js'
import {A,B} from './room.js'
export function lifering(p,x,y,r=12,Q=blush){
  p.oval(x,y,r,r,cream,ink)
  for(let i of [-1,1]){
    p.rect(x+i*(r-2)-2,y-3,5,7,Q[1])
    p.rect(x-3,y+i*(r-2)-2,7,5,Q[1])
  }
  p.oval(x,y,Math.round(.53*r),Math.round(.53*r),blue[2],ink)
  p.oval(x+1,y+1,Math.round(.4*r),Math.round(.4*r),'#4c6483')
}
export function sail(p,x,y,Q=pine,r=14){
  p.line(x,y-5,x,y-r*2,walnut[2],2)
  p.poly([x-2,y-2*r+4,x-2,y-10,x-12,y-10],white,ink)
  p.poly([x+3,y-r*2+7,x+3,y-10,x+12,y-10],Q[0],ink)
  p.poly([x-15,y-8,x+15,y-8,x+10,y-1,x-10,y-1],Q[1],ink)
  p.line(x-11,y-6,x+12,y-6,cream)
  p.poly([x,y-r*2,x+8,y-r*2+3,x,y-r*2+5],blush[1],ink)
}
function picnic(p,x,y){
  p.oval(x,y-15,9,13,birch[0],ink)
  p.oval(x,y-15,6,10,milk[0],walnut[2])
  p.round(x-14,y-16,29,16,oak[1],ink,3)
  for(let i=-10;i<12;i+=4)p.line(x+i,y-12,x+i,y-2,oak[2])
  for(let j=-11;j<0;j+=4)p.line(x-12,y+j,x+11,y+j,birch[0])
  p.rect(x-15,y-17,31,6,birch[1],ink)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)p.dot(x-9+i*3,y-16+j*3,(i+j)%2?blush[1]:cream,3)
}
function jug(p,x,y){
  p.oval(x+7,y-13,6,7,blue[0],ink)
  p.oval(x+7,y-13,4,5,cream,dark)
  p.round(x-9,y-24,18,24,blue[4],ink,4)
  p.rect(x-8,y-16,16,13,honey[0]);p.line(x-6,y-19,x-6,y-5,white,2)
  for(const [u,v] of [[0,-7],[4,-12]])p.oval(x+u,y+v,3,3,cream,honey[1])
  p.oval(x,y-24,9,3,white,ink);p.oval(x,y-24,6,2,blue[0])
  p.line(x+3,y-21,x+7,y-31,green[3],2);p.oval(x+9,y-29,3,2,green[0],green[3])
}
function melon(p,x,y){
  p.oval(x,y-6,14,6,green[1],ink);p.oval(x,y-8,14,6,green[0],green[2])
  p.poly([x-12,y-8,x,y-24,x+12,y-8,x+6,y-5,x-7,y-5],blush[1],blush[3])
  for(let [u,v] of [[-6,-9],[4,-9],[1,-13],[0,-18]])p.dot(x+u,y+v,ink,1,2)
}
function scope(p,x,y,P=walnut){
  for(let i of [-1,1]){
    p.line(x+i*6-1,y-5,x+i*6+3,y-19,ink,7)
    p.line(x+i*6,y-4,x+i*6+4,y-18,P[1],5)
    p.oval(x+i*6,y-5,5,5,blue[2],ink)
    p.oval(x+i*6-1,y-6,2,2,blue[0])
  }
  p.rect(x-2,y-14,10,5,P[0],ink)
}
function camera(p,x,y,Q=blush){
  p.round(x-7,y-20,10,9,Q[1],ink)
  p.round(x-13,y-17,27,18,walnut[3],ink,3)
  p.rect(x-12,y-15,25,5,Q[0])
  p.oval(x+2,y-8,7,7,milk[1],ink)
  p.oval(x+2,y-8,5,5,blue[2],ink)
  p.dot(x,y-11,blue[0],3)
  p.dot(x-9,y-14,white,4,2)
}
function compass(p,x,y){
  p.oval(x,y-16,4,6,honey[1],ink);p.oval(x,y-16,2,4,cream)
  p.oval(x,y-9,10,9,honey[1],ink);p.oval(x,y-10,8,7,cream,dark)
  p.poly([x-4,y-5,x-1,y-11,x+5,y-15,x+2,y-9],blush[1],blush[3])
  p.dot(x-1,y-11,honey[1],3)
}
function starfish(p,x,y,P=blush){
  const pts=[]
  for(let j=0;j<10;j++){
    const t=Math.PI*j/5,r=j%2===0?12:5
    pts.push(x+r*Math.sin(t),y-10-r*Math.cos(t))
  }
  p.poly(pts,P[1],ink)
  for(let j=0;j<10;j+=2)p.line(x,y-10,pts[j]*.7+x*.3,pts[j+1]*.7+(y-10)*.3,P[0],2,3)
}
export function lantern(p,x,y,P=pine){
  p.oval(x,y-21,8,9,P[1],ink);p.oval(x,y-21,6,7,milk[0],ink)
  p.round(x-8,y-23,17,22,honey[0],ink,4)
  p.rect(x-9,y-24,19,6,P[1],ink);p.rect(x-9,y-6,19,7,P[1],ink)
  for(let j of [-6,5])p.dot(x+j,y-18,P[2],2,13)
  p.oval(x,y-11,3,5,white)
  p.dot(x-6,y-4,P[0],10,1)
}
const dock='table counter shelf bench'
define('lifeRing','Lifebuoy',[20,15],dock,'plush',(p,x,y)=>lifering(p,x,y-12))
define('sail','Model sailboat',[18,11],dock,'wood',sail)
define('picnic','Picnic basket',[20,16],dock,'plush',picnic)
define('lemonade','Lemonade',[14,12],dock,'cup',jug)
define('melon','Watermelon',[18,14],dock,'soft',melon)
define('binos','Binoculars',[16,13],dock,'wood',scope)
define('camera','Film camera',[17,12],generic,'click',camera)
define('compass','Brass compass',[15,11],generic,'cup',compass)
define('starfish','Starfish',[15,12],generic,'soft',starfish)
define('lantern','Camping lantern',[15,13],dock,'wood',lantern)
define('map','Treasure map',[16,11],generic,'unpack',(p,x,y)=>{stack(p,x,y,1,2);p.line(x-6,y-13,x+4,y-8,blush[2],2);p.line(x+1,y-14,x-4,y-8,blush[2],2)})

function railing(p,w,t){
  for(let j=0;j<=w;j+=12)p.block(j,0,0,4,4,j%48===0?61:46,milk)
  for(let j=0;j<w;j+=48){
    p.block(j-2,-2,60,8,8,4,t.trim)
    p.oval(...p.pt(j+2,2,68),5,5,honey[0],ink)
  }
  p.block(-2,-2,37,w+5,8,6,birch)
  p.block(-1,-1,3,w+4,7,5,oak)
}
function parasol(p,x,z,Q=blush){
  const [u,v]=p.pt(x,z)
  p.fade(.19,()=>p.oval(u-19,v+17,78,34,'#593f63'))
  p.oval(u,v-2,17,7,milk[1],ink)
  p.rect(u-3,v-112,7,109,birch[1],ink);p.rect(u-2,v-111,2,106,birch[0])
  const edge=i=>[u+Math.cos(i*Math.PI/6)*78,v-92+Math.sin(i*Math.PI/6)*34]
  for(const i of [6,7,8,9,10,11,0,1,2,3,4,5]){
    const a=edge(i),b=edge(i+1),P=i%2?milk:Q
    p.poly([u,v-139,...a,...b],P[i>5?1:0],dark)
    p.poly([...a,...b,b[0],b[1]+7,(a[0]+b[0])/2,(a[1]+b[1])/2+13,a[0],a[1]+7],P[1],dark)
    p.line(u,v-137,a[0],a[1],P[4],2)
  }
  p.oval(u,v-139,5,4,honey[1],ink)
}
function terraceScene(l,add,image){
  const t=l.t
  add(3,p=>{
    p.mirror(()=>railing(p,B,t))
    railing(p,A,t)
    for(let i=0;i<4;i++){
      let [u,v]=p.pt(2,52+i*44,46)
      ivy(p,u,v,36,1,l.seed+i*4)
    }
    p.block(13,3,0,6,6,104,oak)
    p.block(229,3,0,6,6,104,oak)
    stringLight(p,false,13,230,105,31)
    pennant(p,15,230,98,33)
  })
  add(4,p=>{
    mat(p,53,62,132,114,t.cloth,milk,1)
    for(const b of l.solids)contact(p,...b.slice(0,4))
  })
  add(10,p=>{
    for(let x=53;x<194;x+=32){
      p.block(x,5,6,31,19,19,oak)
      plant(p,...p.pt(x+14,16,24),9,1,x%3===2?milk:pine,l.seed+x)
    }
    p.mirror(()=>cabinet(p,138,7,64,28,33,t.wall,birch,2))
    floorPlant(p,25,29,15,milk)
    floorPlant(p,214,35,17,blush,2)
    parasol(p,56,48,l.cycle%2?pine:blush)
    p.mirror(()=>sofa(p,58,6,77,45,pine))
    pillow(p,...p.pt(30,75,29),blush,1)
  })
  add(14,p=>{
    sofa(p,119,32,78,43,t.trim)
    pillow(p,...p.pt(180,52,29),honey,2)
  })
  add(26,p=>{
    table(p,68,100,71,50,27,birch,milk)
    bloom(p,...p.pt(79,113,27),honey)
    stool(p,t,89,161)
    roundTable(p,198,152,27,30)
  })
}
export function terrace(){
  return plan('The Roof Garden','Picnic|Outdoors|Beach bag',[
    'picnic melon lemonade buns cookies','lantern camera binos watering daisyPot','ball hat shell towelsBlue starfish'
  ],[[99,63],[178,99],[148,172]],[
    ['bench','sofa',25,89,23,32,29],['back','sofa',132,49,32,23,29],['chest','counter',9,140,24,60,34],
    ['low','table',95,103,40,44,27],['end','table',184,138,28,28,27],['seat','chair',91,163,21,20,31]
  ],terraceScene,{
    outdoor:true,cat:[100,173,31],startAt:[131,195],
    cabinets:[['Garden tools',138,7,64,28,33,true,2,'wall']],
    solids:[[51,5,162,19],[8,138,28,64,34,10],[11,12,28,28],[197,17,37,35],[45,36,22,24],[6,58,45,77],[119,32,78,43,55,14],[68,100,71,50,27,26],[89,161,26,24,31,26],[178,132,40,40,27,26]],
    dirt:'leaf water bits wrapper confetti coffee leaf dust soil bits',
    dots:[[46,154],[152,103],[109,121,27],[219,85],[80,184],[169,139],[195,191],[73,67],[128,161],[104,45],[122,78],[196,150,27],[98,115,27],[54,191],[182,97],[19,167,34]]
  })
}

function porthole(p,x,y,r,t){
  const P=['#494058','#bb7551','#ffcc72','#ffeca4','#a8644e','#573c4d']
  for(let i=0;i<6;i++)p.oval(x,y,r-i,r-i,P[i])
  p.oval(x,y,r-6,r-6,'#91cdf3')
  p.oval(x-5,y-4,5,5,cream)
  for(let j=-r+7;j<=r-7;j++){
    const k=Math.floor(Math.sqrt((r-6)**2-j*j))
    const z=Math.min(k-1,Math.round(Math.sin((j+t)*.33)*2+4))
    p.line(x+j,y+z,x+j,y+k,pine[1])
    p.dot(x+j,y+z,milk[0])
  }
  p.line(x-9,y+4,x+3,y-10,white,2,2)
  for(let i=0;i<8;i++){
    const u=x+Math.cos(i*Math.PI/4)*(r-3),v=y+Math.sin(i*Math.PI/4)*(r-3)
    p.oval(u,v,1,1,ink);p.dot(u,v,honey[0])
  }
}
function wheel(p,x,y,r=21){
  p.oval(x,y,r,r,walnut[3],ink)
  p.oval(x,y,r-2,r-2,oak[1],ink)
  p.oval(x,y,r-6,r-6,walnut[1],ink)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,u=x+Math.cos(a)*(r+6),v=y+Math.sin(a)*(r+6)
    p.line(x-2,y-2,u-2,v-2,ink,5)
    p.line(x-1,y-1,u-1,v-1,birch[1],3)
    p.oval(u,v,2,2,honey[0],ink)
  }
  p.oval(x,y,7,7,honey[1],ink);p.oval(x,y,4,4,birch[0],ink)
}
function cabinScene(l,add,img){
  const t=l.t
  add(3,p=>{
    const cladding=w=>{
      for(let b=0;b<11;b++){
        p.front(1,2,4+b*11.5,w-3,12,b%2?'#976052':'#ac6752',walnut[2])
        p.edge([1,2,5+b*11.5],[w-1,2,5+b*11.5],oak[0],1,3)
      }
      p.block(1,1,0,w-3,5,6,walnut)
      p.block(2,1,120,w-2,6,8,oak)
    }
    cladding(A);p.mirror(()=>cladding(B))
    for(const j of [30,91,152])porthole(p,...p.pt(4,j,87),23,l.cycle)
    wheel(p,...p.pt(122,5,86))
    lifering(p,...p.pt(200,6,83),24,blush)
    lifering(p,...p.pt(51,6,87),19,blue)
    pennant(p,8,235,128,9)
    stringLight(p,true,21,202,126,17)
  })
  add(4,p=>{
    mat(p,73,74,88,100,blue,milk,1)
    for(const b of l.solids)contact(p,...b.slice(0,4))
  })
  add(10,p=>{
    p.mirror(()=>cabinet(p,25,6,126,42,27,walnut,birch,4))
    p.block(7,28,28,39,120,6,milk)
    p.block(7,50,32,41,99,5,blue)
    for(let j=57;j<148;j+=19){
      p.top(8,j,37,39,5,cream)
      p.side(48,j,28,5,9,milk[1])
    }
    pillow(p,...p.pt(25,42,36),milk,2)
    pillow(p,...p.pt(27,60,37),pine,0)
    cabinet(p,68,6,85,32,42,t.trim,birch,3)
    shelf(p,t,156,49,72,17)
    lantern(p,...p.pt(80,21,43),blush)
    stool(p,t,88,49)
    p.block(163,7,0,61,35,28,walnut)
    p.block(162,6,26,63,37,6,oak)
    for(let x of [168,205])p.block(x,6,1,8,37,32,honey)
    p.block(187,40,17,12,5,10,honey);p.oval(...p.pt(195,46,22),2,3,ink)
    roundTable(p,29,179,37,31)
    lamp(p,...p.pt(31,177,37),honey)
  })
  add(25,p=>{
    table(p,134,125,74,45,39,oak)
    p.top(138,129,39,28,29,cream,walnut[2])
    for(let i of [0,1,2,3])p.edge([141,132+6*i,39],[161,132+6*i,39],blue[0],2)
    p.star(...p.pt(155,147,39),blush[2],5)
    stool(p,t,161,173)
  })
}
export function cabin(){
  return plan('Captain’s Cabin','Navigator|Beachcombing|The bunk',[
    'sail binos map compass lantern','shell starfish camera lifeRing mug','towelsBlue throw hat journal clock'
  ],[[84,110],[158,78],[100,168]],[
    ['cot','bed',9,73,35,73,37],['chartCase','counter',94,8,57,27,43],['chart','table',169,127,36,40,39],
    ['seat','chair',163,175,22,20,31],['stool','chair',90,51,22,20,31],
    ['ledge','shelf',178,1,29,15,49],['lid','bench',176,9,28,31,32]
  ],cabinScene,{
    cat:[24,127,37],startAt:[136,192],
    cabinets:[['Bunk storage',25,6,126,42,27,true,1,'walnut'],['Chart cabinet',68,6,85,32,42],['Sea chest',163,7,61,35,30,false,1,'walnut']],
    solids:[[6,25,42,126,37,10],[68,6,85,32],[88,49,26,24,31,10],[163,7,61,35],[8,158,42,42,37,10],[134,125,74,45,39,25],[161,173,26,24,31,25]],
    dirt:'water dust bits leaf scrap coffee dust yarn water wrapper',
    dots:[[56,51],[121,102],[193,73],[98,148],[211,191],[183,150,39],[77,176],[24,84,37],[169,104],[119,188],[62,131],[85,79],[19,101,37],[117,19,43],[124,164],[192,91]]
  })
}
