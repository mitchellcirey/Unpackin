import {ink,dark,cream,white,oak,walnut,milk,birch,blush,blue,pine,honey,lilac,green,tint,random} from './pixel.js'
import {plan,mat,floorPlant,tallLight,roundTable,vase,orb,pillow,pennant,nightSky} from './shared.js'
import {rug,poster,stringLight,hanging,windowArt,mirror} from './room.js'
import {plant,pot,ivy,leaf,frame,bookRow,stack,clock,lamp,mug} from './props.js'
import {grain,contact,shelf,stool,legs,desk,bookcase,dresser} from './furniture.js'
import {cabinet,table,canister,plates,bowl,cutlery,bottle,runner,tileWall} from './kitchen.js'
import {define,folded,generic} from './items.js'

import {sofa,speaker} from './lounge.js'

export function vinyl(p,x,y,Q=blush,r=11){
  p.oval(x,y-r,r,r,'#393047',ink)
  for(let i=r-2;i>4;i-=3)p.oval(x,y-r,i,i,'#493951','#706087')
  p.oval(x,y-r,4,4,Q[1],ink)
  p.dot(x,y-r,cream)
  p.path([x-r+3,y-r-3,x-r+5,y-r-6,x-r+7,y-r-7],blue[0])
}
function recordSleeve(p,x,y,P=blue){
  vinyl(p,x+7,y-1,P,10)
  p.round(x-13,y-21,20,22,P[0],ink,1)
  p.rect(x-12,y-14,18,14,P[1])
  p.oval(x,y-13,4,4,honey[0])
  p.poly([x-12,y-6,x-6,y-12,x-1,y-7,x+5,y-11,x+5,y-2,x-12,y-2],P[2])
  p.dot(x-11,y-19,cream,10,2)
}
function tape(p,x,y,P=blush){
  p.round(x-10,y-14,21,15,P[1],ink)
  p.rect(x-8,y-12,17,8,cream,dark)
  p.round(x-6,y-10,13,5,walnut[3])
  for(let i of [-1,1])p.oval(x+4*i,y-8,2,2,white,ink)
  p.dot(x-6,y-3,P[3],13,2)
}
function tambourine(p,x,y){
  p.oval(x,y-6,14,7,blush[2],ink)
  p.oval(x,y-11,14,7,blush[0],ink)
  p.oval(x,y-11,11,5,cream,blush[2])
  for(let i of [-11,-4,4,11])p.oval(x+i,y-2-Math.abs(i)*.35,3,1,honey[0],dark)
  p.star(x,y-11,honey[1],4)
}
function mic(p,x,y){
  p.oval(x,y-3,8,3,blue[2],ink)
  p.rect(x-2,y-20,4,17,blue[0],ink)
  p.line(x-7,y-21,x+6,y-15,ink,5)
  p.line(x-6,y-20,x+6,y-14,milk[1],3)
  p.oval(x-5,y-20,6,6,blue[1],ink)
  p.dot(x-8,y-24,blue[0],2,6)
  for(let i=0;i<3;i++)p.line(x-9,y-22+i*2,x-2,y-22+i*2,blue[2],1,2)
}
function metronome(p,x,y){
  p.poly([x-9,y,x-3,y-26,x+3,y-26,x+9,y],oak[1],ink)
  p.poly([x-6,y-5,x-2,y-24,x+1,y-24,x+5,y-5],walnut[3],ink)
  p.line(x,y-5,x+7,y-23,cream,2);p.rect(x+3,y-18,5,5,honey[1],dark)
}
function harp(p,x,y){
  p.oval(x,y-7,10,7,blue[1],ink)
  for(let i=-3;i<=3;i++){
    const h=17+(3-Math.abs(i))*2
    p.rect(x+i*3-1,y-h,4,h-5,[blush,honey,green,pine,blue,lilac,blush][i+3][0],ink)
  }
  p.rect(x-10,y-9,21,3,birch[1],ink)
}
const M='piano table shelf counter'
define('album','Coral record',[20,10],M,'plush',recordSleeve)
define('lp','Indigo vinyl',[19,10],M,'plush',(p,x,y)=>vinyl(p,x,y,pine))
define('cassette','Cassette',[16,8],M,'wood',tape)
define('mix','Mixtape',[16,8],M,'wood',(p,x,y)=>tape(p,x,y,pine))
define('mic','Microphone',[14,12],M,'wood',mic)
define('tempo','Metronome',[14,11],M,'wood',metronome)
define('tambourine','Tambourine',[19,13],M,'wood',tambourine)
define('kalimba','Thumb piano',[16,12],M,'wood',harp)
export function piano(p,x,z,Q=walnut){
  p.block(x,z,3,105,22,72,Q)
  p.block(x-1,z-1,73,108,25,5,birch)
  p.front(x+5,z+22,8,95,28,Q[2],ink)
  p.front(x+8,z+22,10,89,24,Q[1],Q[3])
  for(const k of [45,51,57])p.block(x+k,z+22,3,4,10,3,honey)
  for(const a of [0,98]){
    p.block(x+a,z+31,0,7,7,44,Q)
    p.block(x+a-1,z+30,1,9,9,4,birch)
    p.block(x+a,z+22,37,7,17,12,Q)
  }
  p.block(x+4,z+22,37,97,18,6,Q)
  p.top(x+7,z+21,44,90,18,ink,ink)
  for(let a=0;a<22;a++)p.block(x+8+4*a,z+22,43,4,16,3,milk,dark)
  for(let a=0;a<21;a++)if(![2,6].includes(a%7))p.block(x+11+4*a,z+21,46,2,10,2,[dark,ink,ink])
  p.front(x+4,z+22,50,97,20,Q[2],Q[3])
  for(const k of [0,1]){
    p.front(x+34+k*18,z+23,53,18,19,cream,ink)
    for(let j=0;j<3;j++)p.edge([x+37+k*18,z+24,58+j*4],[x+48+k*18,z+24,58+j*4],oak[2],1,j===2?2:1)
  }
  p.block(x+31,z+22,50,43,5,3,oak)
}
export function recordPlayer(p,x,z,h){
  p.block(x,z,h,47,31,10,oak)
  p.front(x+2,z+31,h+2,43,6,walnut[2],ink)
  for(const i of [36,41])p.oval(...p.pt(x+i,z+31,h+5),2,2,honey[1],ink)
  p.top(x+2,z+2,h+10,43,27,blue[2],ink)
  const [u,v]=p.pt(x+18,z+16,h+11)
  for(let r=17;r>4;r-=3)p.oval(u,v,r,r/2,'#3d3049','#79618a')
  p.oval(u,v,6,3,blush[1],ink)
  p.dot(u,v-1,cream,2)
  p.path([u+21,v+4,u+22,v+13,u+6,v+8],ink,3)
  p.path([u+22,v+4,u+23,v+13,u+7,v+8],cream)
  p.front(x,z,h+10,47,28,'#9798b7',ink)
  p.front(x+3,z,h+13,41,22,'#b5def0',blue[3])
  p.edge([x+4,z,h+23],[x+15,z,h+34],white,2)
}
function musicRoom(l,add,image){
  const t=l.t
  add(3,p=>{
    windowArt(p,t,image,63,92,59,63,l.view)
    stringLight(p,true,9,197,128,14,true)
    poster(p,24,78,35,42,2,true)
    for(const [x,y,i] of [[59,98,0],[102,94,3],[145,97,2],[188,80,1],[218,86,4]]){
      vinyl(p,...p.pt(x,2,y),[blush,pine,blue,honey,lilac][i],i>1?15:12)
    }
    poster(p,28,85,30,37,0)
    poster(p,167,52,26,30,1)
    stringLight(p,false,13,235,126,8)
  })
  add(4,p=>{
    rug(p,132,117,81,t.rug)
    for(const b of l.solids)contact(p,...b.slice(0,4))
  })
  add(10,p=>{
    piano(p,43,6)
    plant(p,...p.pt(54,16,78),7,1,blush)
    metronome(p,...p.pt(135,16,78))
    p.block(75,57,0,42,23,26,walnut)
    p.block(74,56,24,44,25,6,t.cloth)
    p.mirror(()=>cabinet(p,48,5,119,37,39,walnut,birch,4))
    p.mirror(()=>recordPlayer(p,82,8,40))
    for(const j of [51,142])p.mirror(()=>speaker(p,j,11,41,20,blue))
    tallLight(p,21,23,blush,75)
    floorPlant(p,27,189,12,birch,2)
    sofa(p,160,7,74,48,t.trim)
    pillow(p,...p.pt(177,33,30),honey,2)
  })
  add(25,p=>{
    roundTable(p,70,149,27,37,walnut)
    stool(p,t,56,178)
  })
}
export function music(){
  return plan('Record Room','Records|Instruments|On air',[
    'lp album cassette mix movie','tempo kalimba tambourine radio books','mic headset journal star mug'
  ],[[118,119],[176,94],[192,158]],[
    ['ivory','piano',69,7,54,21,78],['bench','bench',76,57,39,22,30],['seat','sofa',190,23,29,29,29],
    ['stand','table',53,132,34,34,27],['cushion','chair',58,180,22,20,31]
  ],musicRoom,{
    cabinets:[['Record cabinet',48,5,119,37,39,true,2,'walnut']],
    cat:[67,189,31],solids:[[43,6,105,40],[74,56,44,25,30,10],[5,48,37,119],[9,10,22,23],[13,175,27,27,42,10],[160,7,74,48],[45,124,50,50,27,25],[56,178,26,24,31,25]],
    dirt:'dust scrap coffee bits wrapper dust scrap leaf dust confetti',
    dots:[[117,165],[135,85],[71,146,27],[207,134],[182,61],[94,104],[206,183],[49,73],[161,125],[155,184],[185,107],[115,123],[145,155],[76,91],[106,18,78],[93,65,30]]
  })
}

export function volume(p,x,y,P=blush,title=0){
  p.poly([x-6,y-4,x-6,y-23,x+4,y-26,x+9,y-23,x+9,y-3,x-1,y+1],P[0],ink)
  p.poly([x-5,y-22,x+4,y-25,x+8,y-23,x-1,y-20],milk[1],ink)
  p.poly([x-6,y-23,x-1,y-20,x-1,y,x-6,y-3],P[2],ink)
  p.poly([x-1,y-20,x+9,y-23,x+9,y-3,x-1,y],P[1],ink)
  for(let i of [6,17])p.line(x-5,y-i-2,x-2,y-i,cream)
  p.line(x+1,y-17,x+7,y-19,cream)
  if(title)p.star(x+4,y-10,cream,3)
  else p.flower(x+3,y-12,cream,honey[1],2)
}
function globe(p,x,y){
  p.oval(x,y-2,8,3,oak[0],ink)
  p.rect(x-2,y-8,5,6,oak[1],ink)
  p.oval(x,y-17,12,12,oak[1],ink)
  p.oval(x-1,y-18,10,10,blue[0],ink)
  p.poly([x-9,y-21,x-3,y-26,x+2,y-25,x,y-20,x-3,y-18,x-4,y-13,x-7,y-16],green[1],green[2])
  p.poly([x+5,y-21,x+8,y-18,x+5,y-13,x+2,y-11,x+1,y-16],green[0],green[2])
  p.path([x-10,y-24,x-1,y-16,x+9,y-11],cream)
  p.line(x+5,y-26,x+7,y-30,ink,2)
}
function readers(p,x,y){
  p.path([x-12,y-6,x-4,y-14,x+6,y-14],walnut[2],2)
  p.path([x+10,y-6,x+14,y-12,x+9,y-15],walnut[2],2)
  p.line(x-8,y-6,x+9,y-6,dark,2)
  for(const i of [-6,6]){
    p.oval(x+i,y-5,5,5,pine[4],ink)
    p.line(x+i-3,y-4,x+i+1,y-8,white,2)
  }
}
function letter(p,x,y){
  p.poly([x-12,y-6,x-2,y-13,x+13,y-6,x+3,y+1],cream,ink)
  p.path([x-12,y-6,x,y-5,x-2,y-13],oak[2])
  p.heart(x,y-6,blush[2])
}
define('atlas','World atlas',[13,9],generic,'plush',(p,x,y)=>volume(p,x,y,pine,1))
define('poems','Poetry book',[13,9],generic,'plush',volume)
define('novels','Mysteries',[18,11],generic,'plush',(p,x,y)=>bookRow(p,x-7,y-6,3,1,10))
define('fairytale','Fairy tales',[13,9],generic,'plush',(p,x,y)=>volume(p,x,y,lilac,1))
define('globe','Tiny globe',[18,15],generic,'wood',globe)
define('glasses','Reading glasses',[17,10],generic,'click',readers)
define('letter','Sealed letter',[15,10],generic,'unpack',letter)
define('lamp','Reading lamp',[18,14],generic,'wood',(p,x,y)=>lamp(p,x,y,pine,false))

export function hearth(p,x,z,n=0){
  p.block(x+7,z,0,73,17,122,walnut)
  for(let j=0;j<16;j++){
    for(let i=0;i<6;i++){
      const a=Math.max(0,i*16-j%2*8),b=Math.min(73,(i+1)*16-j%2*8)
      if(b>a)p.front(x+7+a,z+17,3+j*7.5,b-a-1,7,[oak[2],walnut[1],oak[1],walnut[1]][(j*7+i)%4],walnut[2])
    }
  }
  p.block(x,z,0,87,29,6,birch)
  p.block(x+4,z,5,79,24,54,oak)
  p.front(x+13,z+24,6,61,46,walnut[3],ink)
  p.front(x+18,z+24,7,51,40,'#442c3e',ink)
  for(let i=0;i<2;i++){
    const a=i?x+70:x+3
    p.block(a,z+17,4,14,11,51,milk)
    for(let j=0;j<5;j++)p.block(a-1,z+17,j*10+6,16,12,9,birch)
  }
  p.block(x,z,52,87,30,8,oak)
  p.block(x-2,z-1,60,91,33,6,birch)
  const [a,b]=p.pt(x+43,z+27,20)
  for(let i=0;i<4;i++)p.fade(.08,()=>p.oval(a,b,36-5*i,30-i*4,'#ff9833'))
  for(let i=-2;i<3;i++){
    const k=a+i*8,y=b+4*i,r=18+Math.sin(i*8+n)*7
    p.poly([k-8,y+4,k-6,y-8,k-2,y-6,k+2,y-r,k+7,y-9,k+7,y+4],honey[2])
    p.poly([k-5,y+4,k,y-r*.6,k+5,y+5],honey[0])
  }
  for(let i of [1,-1]){
    p.line(a-19,b-4+i*4,a+15,b+11-i*6,ink,7)
    p.line(a-18,b-3+i*4,a+16,b+12-i*6,walnut[1],5)
  }
  p.oval(...p.pt(x+43,z+17,95),21,21,birch[0],ink)
  p.oval(...p.pt(x+43,z+17,95),17,17,cream,walnut[1])
  const [u,v]=p.pt(x+43,z+17,95)
  for(let i=0;i<12;i++)p.dot(u+Math.cos(i*.5236)*14,v+Math.sin(i*.5236)*14,walnut[2],2)
  p.path([u-8,v-4,u,v,u+7,v-8],ink,2)
}
function readingRoom(l,add,image){
  const t=l.t
  add(3,p=>{
    windowArt(p,t,image,90,86,58,65,l.view)
    poster(p,187,64,18,28,2,true)
    stringLight(p,true,6,90,130,12)
    hanging(p,176,124,16)
    poster(p,18,77,32,40,2)
    stringLight(p,false,159,235,125,12,true)
  })
  add(4,p=>{
    mat(p,57,61,133,110,t.rug,blush,1)
    for(const b of l.solids)contact(p,...b.slice(0,4))
    for(let i=0;i<6;i++)p.fade(.09,()=>p.oval(...p.pt(105,36),64-i*6,30-i*3,'#ffbd53'))
  })
  add(9,p=>{
    bookcase(p,t,4,10,24,67,84,19)
    hearth(p,58,3,l.cycle)
    p.mirror(()=>bookcase(p,t,4,160,28,73,91,9))
    plant(p,...p.pt(69,20,66),7,2,blue)
    frame(p,...p.pt(128,18,66))
    sofa(p,142,72,77,46,t.trim)
    pillow(p,...p.pt(159,98,30),milk,1)
    floorPlant(p,45,28,12,milk,2)
    tallLight(p,221,56,honey,82)
    p.mirror(()=>desk(p,t,92,5,91))
    stool(p,t,42,122)
  })
  add(25,p=>{
    table(p,64,160,64,38,30,walnut)
    bookRow(p,...p.pt(71,178,30),3,1,2)
    roundTable(p,213,163,29,28)
  })
}
export function library(){
  return plan('Fireside Library','Classics|Desk things|Reading nook',[
    'atlas novels poems fairytale journal','globe letter glasses lamp clock','books throw mug cushion candle'
  ],[[87,84],[113,131],[165,157]],[
    ['book1','shelf',9,15,17,26,56],['book2','shelf',9,43,17,24,31],['book3','shelf',168,9,24,18,56],
    ['book4','shelf',193,9,28,18,31],['mantel','shelf',83,6,31,25,66],
    ['desk','desk',8,112,26,50,44],['seat','sofa',175,90,31,26,29],['stool','chair',44,124,22,20,31],
    ['cart','table',92,162,34,34,30],['tea','table',200,150,26,26,29]
  ],readingRoom,{
    cat:[189,105,29],
    solids:[[4,10,24,67],[58,3,87,32],[160,4,73,28],[142,72,77,46,53,9],[31,14,25,27],[212,44,22,24],[5,92,31,91],[42,122,26,24,31,9],[64,160,64,38,30,25],[194,144,38,38,29,25]],
    dirt:'scrap dust coffee dust leaf yarn bits scrap dust coffee',
    dots:[[52,69],[86,145],[113,179,30],[198,53],[133,81],[169,129],[182,191],[67,106],[37,179],[129,118],[77,119],[161,56],[198,139],[13,133,44],[97,94],[153,176]]
  })
}
