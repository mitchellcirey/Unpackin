import {ink,dark,cream,white,oak,walnut,milk,birch,blush,blue,pine,honey,lilac,green,tint,random} from './pixel.js'
import {plan,mat,floorPlant,tallLight,roundTable,vase,orb,pillow,pennant,nightSky} from './shared.js'
import {rug,poster,stringLight,hanging,windowArt,mirror} from './room.js'
import {plant,pot,ivy,leaf,frame,bookRow,stack,clock,lamp,mug} from './props.js'
import {grain,contact,shelf,stool,legs,desk,bookcase,dresser} from './furniture.js'
import {cabinet,table,canister,plates,bowl,cutlery,bottle,runner,tileWall} from './kitchen.js'
import {define,folded,generic} from './items.js'

import {sofa,television,speaker,consolePad} from './lounge.js'

const neon=['#8b9ae8','#6863aa','#4f417d','#302952','#c4edf9']
function portable(p,x,y,Q=pine){
  p.round(x-9,y-25,19,26,Q[2],ink,3)
  p.round(x-8,y-24,15,23,Q[1],null,2)
  p.rect(x-7,y-22,13,12,blue[3],ink)
  p.rect(x-5,y-20,9,7,green[0])
  p.dot(x-4,y-17,green[3],2);p.dot(x-2,y-16,green[2],5,2)
  p.dot(x-5,y-9,ink,2,6);p.dot(x-7,y-7,ink,6,2)
  p.dot(x+2,y-6,blush[2],2);p.dot(x+5,y-8,honey[0],2)
}
function machine(p,x,y,Q=blue){
  p.at(x,y-9,()=>{
    p.block(-12,-8,0,24,16,7,Q)
    p.front(-10,8,3,14,2,ink);p.dot(...p.pt(7,8,6),green[0],2)
    p.oval(0,-6,8,4,Q[1],ink);p.oval(0,-7,6,3,Q[0],Q[3])
    p.dot(0,-8,Q[3],2)
  })
}
function robot(p,x,y,Q=blue){
  p.at(x,y,()=>{
    p.line(0,-20,2,-30,ink,2);p.oval(3,-30,2,2,honey[0],ink)
    for(let i of [-1,1]){
      p.round(i*5-3,-6,7,7,Q[1],ink)
      p.round(i*9-3,-14,6,9,Q[1],ink)
    }
    p.rect(-7,-15,14,11,Q[0],ink)
    p.round(-11,-26,22,14,Q[1],ink)
    p.round(-9,-23,17,9,blue[3],ink)
    for(let i of [-1,1])p.rect(i*4-1,-21,3,4,pine[4])
    p.heart(0,-9,blush[2])
  })
}
function cartridge(p,x,y,P=lilac){
  p.round(x-8,y-18,17,19,blue[2],ink)
  p.rect(x-6,y-15,13,12,P[1],ink)
  p.star(x,y-9,honey[0],4)
  p.dot(x-4,y-17,blue[0],9,1)
}
function lava(p,x,y,Q=blush){
  p.poly([x-8,y,x-5,y-9,x-8,y-14,x-4,y-31,x+4,y-31,x+8,y-14,x+5,y-9,x+8,y],blue[1],ink)
  p.poly([x-5,y-10,x-7,y-16,x-4,y-26,x+4,y-26,x+7,y-16,x+5,y-10],Q[2],dark)
  p.oval(x+1,y-14,3,4,Q[0]);p.oval(x-2,y-22,2,3,honey[0])
  p.dot(x-5,y-17,white,1,5)
}
function trophy(p,x,y){
  p.rect(x-7,y-6,15,7,walnut[2],ink)
  p.rect(x-3,y-12,7,8,honey[1],ink)
  p.poly([x,y-29,x+4,y-21,x+12,y-20,x+6,y-14,x+8,y-6,x,y-10,x-8,y-6,x-6,y-14,x-12,y-20,x-4,y-21],honey[1],ink)
  p.star(x,y-17,honey[0],6)
}
define('handheld','Pocket console',[14,10],generic,'click',portable)
define('console','Disc console',[24,16],generic,'wood',machine)
define('cartridge','Game cartridge',[13,8],generic,'click',cartridge)
define('robot','Tin robot',[15,12],generic,'wood',robot)
define('bot','Pink robot',[15,12],generic,'wood',(p,x,y)=>robot(p,x,y,blush))
define('lava','Lava lamp',[13,11],generic,'cup',lava)
define('cupStar','Star trophy',[15,12],generic,'cup',trophy)
define('pad2','Mint controller',[18,13],generic,'click',(p,x,y)=>consolePad(p,x,y,pine))
export function arcadeMachine(p,x,z,Q=neon){
  p.block(x,z,0,43,36,6,walnut)
  p.block(x,z,6,43,32,38,Q)
  p.front(x+5,z+32,12,33,27,Q[2],ink)
  for(let i=0;i<3;i++)p.edge([x+9,z+32,15+i*5],[x+23,z+32,15+i*5],Q[0],2)
  p.block(x+20,z+31,25,15,3,12,blue)
  for(const i of [23,29])p.front(x+i,z+34,29,4,6,ink,honey[0])
  p.block(x-1,z,43,45,39,8,Q)
  p.block(x,z,51,43,22,47,Q)
  p.front(x+4,z+22,53,35,38,'#26203f',ink)
  p.front(x+6,z+22,57,31,31,'#334275',lilac[1])
  const [a,b]=p.pt(x+21,z+22,71)
  p.star(a-7,b-9,honey[0],3);p.star(a+9,b+8,pine[0],3)
  p.stamp(a-6,b-5,['....x..x....','...x....x...','..xxxxxxxx..','.xxwwxxwwxx.','xxxxxxxxxxxx','..xxxxxxxx..','..x......x..','.xx......xx.'],{x:pine[0],w:cream})
  p.block(x-1,z,91,45,32,16,Q)
  p.front(x+2,z+32,93,39,12,Q[3],ink)
  for(let i of [9,21,33])p.star(...p.pt(x+i,z+33,99),i===21?honey[0]:blush[1],4)
  p.edge([x+9,z+30,53],[x+9,z+30,61],ink,2)
  p.oval(...p.pt(x+9,z+30,61),4,4,blush[1],ink)
  for(let k of [25,31])p.oval(...p.pt(x+k,z+30,52),3,2,k===25?honey[0]:pine[1],ink)
  p.side(x+43,z+3,14,14,70,Q[1],Q[3])
  p.edge([x+43,z+13,15],[x+43,z+13,82],Q[0],2)
}
function scene(l,add,img){
  const t=l.t
  add(3,p=>{
    p.mirror(()=>nightSky(p,32,65,91,57,1))
    for(const i of [32,77,123])p.block(0,i,64,5,3,58,neon)
    p.block(0,31,62,10,96,4,birch)
    for(let i=0;i<2;i++)poster(p,151+i*31,79,25,33,i,true)
    stringLight(p,true,8,204,127,13)
    pennant(p,6,227,124,8)
    for(let i of [132,155,176,200,220])p.star(...p.pt(i,2,108-(i%5)*3),i%2?pine[4]:honey[0],4)
  })
  add(4,p=>{
    mat(p,59,79,131,97,neon,lilac,1)
    for(const b of l.solids)contact(p,...b.slice(0,4))
  })
  add(10,p=>{
    p.mirror(()=>sofa(p,33,7,115,46,blue))
    pillow(p,...p.pt(26,52,29),honey,2)
    pillow(p,...p.pt(29,126,29),lilac,1)
    arcadeMachine(p,48,5)
    cabinet(p,109,5,114,33,33,t.trim,birch,4)
    television(p,134,9,35,67,44)
    speaker(p,112,11,34,18,blush)
    speaker(p,202,11,34,18,blush)
    tallLight(p,25,21,lilac,81)
    floorPlant(p,221,63,11,pine,0)
  })
  add(25,p=>{
    table(p,77,82,61,33,24,t.trim)
    roundTable(p,37,176,33,27,oak)
    lava(p,...p.pt(38,176,33),pine)
    stool(p,t,84,173)
  })
}
export function arcade(){
  return plan('Pixel Parade','Game night|Collectibles|Sleepover',[
    'console pad cartridge handheld pad2 headset','robot lava cupStar bot movie','bear cushion throw cookies popcorn soda'
  ],[[150,61],[180,119],[146,168]],[
    ['sofa','sofa',24,67,26,45,29],['table','table',79,84,57,29,24],['seat','chair',86,175,22,20,31],
    ['television','counter',132,24,66,13,34],['extra','shelf',51,7,38,26,107]
  ],scene,{
    cat:[35,102,29],
    cabinets:[['Console cabinet',109,5,114,33,33]],
    solids:[[7,33,46,115],[47,5,45,39],[109,5,114,33],[14,11,19,18],[209,50,23,25],[77,82,61,33,24,25],[18,157,38,38,33,25],[84,173,26,24,31,25]],
    dirt:'wrapper bits coffee dust scrap bits confetti wrapper dust coffee',
    dots:[[67,56],[113,69],[165,79],[201,157],[176,184],[110,98,24],[78,132],[218,104],[134,137],[59,172],[203,76],[111,92,24],[157,153],[89,147],[123,188],[183,119]]
  })
}
