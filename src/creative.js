import {ink,dark,cream,white,oak,walnut,milk,birch,blush,blue,pine,honey,lilac,green,tint,random} from './pixel.js'
import {plan,mat,floorPlant,tallLight,roundTable,vase,orb,pillow,pennant,nightSky} from './shared.js'
import {rug,poster,stringLight,hanging,windowArt,mirror} from './room.js'
import {plant,pot,ivy,leaf,frame,bookRow,stack,clock,lamp,mug} from './props.js'
import {grain,contact,shelf,stool,legs,desk,bookcase,dresser} from './furniture.js'
import {cabinet,table,canister,plates,bowl,cutlery,bottle,runner,tileWall} from './kitchen.js'
import {define,folded,generic} from './items.js'

const paints=[blush,honey,green,pine,blue,lilac]
export function palette(p,x,y){
  p.oval(x,y-6,14,7,birch[2],ink)
  p.oval(x,y-8,14,7,birch[0],ink)
  p.oval(x+4,y-6,3,2,walnut[1],dark)
  for(let i=0;i<6;i++){
    const u=x-10+4*i,v=y-(i===0?6:i===1||i===5?10:12)
    p.oval(u,v,2,1,paints[i][1],paints[i][3]);p.dot(u,v-1,paints[i][0],2,1)
  }
  p.line(x-9,y-3,x+11,y-16,walnut[3],2)
  p.dot(x+8,y-17,milk[0],4,3);p.dot(x+11,y-19,blush[1],3,4)
}
export function brushes(p,x,y,Q=blue){
  for(let i=0;i<5;i++){
    const k=x+(i-2)*4,v=y-19-(i*23)%8
    p.line(x-3+i,y-8,k,v,ink,3);p.line(x-2+i,y-8,k+1,v,birch[0])
    p.rect(k,v,3,3,blue[0])
    p.oval(k+1,v-3,2,4,paints[i][1],ink)
  }
  pot(p,x,y,7,Q,11)
  p.flower(x-1,y-7,cream,honey[1])
}
function tin(p,x,y,Q=blush){
  p.round(x-8,y-15,17,16,milk[0],ink,3)
  p.rect(x+4,y-14,3,12,milk[2])
  p.rect(x-7,y-11,14,8,Q[1]);p.heart(x,y-7,Q[4])
  p.oval(x,y-15,8,3,blue[0],ink);p.oval(x,y-15,6,2,Q[1],Q[3])
  p.path([x-5,y-14,x-4,y-8,x-3,y-12,x+2,y-13],Q[1],2)
  p.dot(x-4,y-15,Q[0],6,1)
}
export function scissors(p,x,y,P=blush){
  p.poly([x-3,y-6,x+6,y-21,x+2,y-6],blue[0],ink)
  p.poly([x-2,y-7,x+10,y-14,x+1,y-4],milk[0],ink)
  for(const i of [-1,1]){
    const u=x-4+4*i,v=y-5+i*2
    p.oval(u,v,4,4,P[1],ink);p.oval(u,v,2,2,cream,P[3])
  }
  p.dot(x-2,y-10,honey[0],2)
}
function crayons(p,x,y){
  p.at(x-2,y-7,()=>{
    p.block(-9,-5,0,18,10,4,blue)
    p.top(-7,-4,4,15,8,ink)
    for(let j=0;j<6;j++)p.edge([-6+2.4*j,-3,5],[-6+2.4*j,3,5],paints[j][1],2)
  })
}
export function scrolls(p,x,y,P=blush){
  for(const [a,b,C] of [[-4,0,milk],[4,-2,P],[-1,-6,blue]]){
    p.round(x+a-6,y+b-20,10,20,C[1],ink)
    p.dot(x+a-4,y+b-18,C[0],4,16)
    p.oval(x+a-1,y+b-20,5,2,C[4],ink)
    p.dot(x+a-3,y+b-21,C[2],4,2)
    p.dot(x+a-5,y+b-12,blush[2],8,3)
  }
}
const work='table desk counter worktop shelf'
define('palette','Paint palette',[21,14],work,'wood',palette)
define('brushes','Paintbrushes',[14,12],work,'cup',brushes)
define('pinkPaint','Coral paint',[13,12],work,'cup',tin)
define('seaPaint','Ocean paint',[13,12],work,'cup',(p,x,y)=>tin(p,x,y,pine))
define('scissors','Scissors',[14,12],work,'click',scissors)
define('pastels','Oil pastels',[18,12],work,'wood',crayons)
define('sketch','Sketchbook',[17,13],work,'plush',(p,x,y)=>{stack(p,x,y,2,2);p.star(x,y-12,cream,3)})
define('paper','Drawing paper',[15,13],work,'unpack',scrolls)
define('paintCup','Brush water',[11,10],work,'cup',(p,x,y)=>mug(p,x,y,lilac,1))
define('easelPic','First painting',[15,9],work,'wood',(p,x,y)=>frame(p,x,y,milk,2))

function easel(p,x,z,n){
  const v=(b,d,h)=>[x+b,z+d,h]
  for(const [u,a,i] of [[1,25,25],[52,25,34],[25,0,28]]){
    p.edge(v(u,a,0),v(i,15,98),ink,6)
    p.edge(v(u+1,a,0),v(i+1,15,98),oak[1],4)
    p.edge(v(u+1,a,0),v(i+1,15,98),birch[0])
  }
  p.block(x-3,z+23,27,67,9,5,birch)
  p.block(x,z+17,33,59,7,60,milk)
  p.front(x+3,z+25,36,53,54,cream)
  const P=paints[(n+1)%6],Q=paints[(n+3)%6]
  for(let a=0;a<50;a++){
    const h=47+22*Math.sin(Math.PI*a/49)**.5
    p.edge(v(a+5,25,43),v(a+5,25,h),P[0])
    p.edge(v(a+5,25,41),v(a+5,25,47+9*Math.sin(a*.14+.7)),Q[1])
  }
  const [a,b]=p.pt(...v(38,25,74))
  p.oval(a,b,7,7,honey[1]);p.dot(a-4,b-3,honey[0],4,2)
  for(const i of [14,26,42]){
    const [u,w]=p.pt(...v(i,25,69+(i%8)))
    p.path([u-4,w,u,w+2,u+4,w-1],blue[3])
  }
  for(let i=0;i<11;i++){
    const [u,w]=p.pt(...v(7+i*4,25,42+i%5))
    p.flower(u,w,i%2?cream:blush[1],honey[1])
  }
  p.block(x+22,z+20,90,13,7,7,oak)
  for(let i=0;i<6;i++)p.dot(...p.pt(x+6+i*7,z+30,32),paints[i][1],5,2)
}
function studioScene(l,add,image){
  const t=l.t
  add(3,p=>{
    windowArt(p,t,image,34,115,47,77,l.view)
    pennant(p,6,140,128,20)
    poster(p,180,63,37,43,l.cycle%3,true)
    for(const [x,y,k] of [[105,49,0],[135,80,1],[148,50,2],[191,80,1],[217,64,0]])poster(p,x,y,20,25,k)
    stringLight(p,false,134,228,125,15,true)
    hanging(p,19,127,21)
  })
  add(4,p=>{
    mat(p,59,65,99,114,t.cloth,pine,1)
    for(const b of l.solids)contact(p,...b.slice(0,4))
  })
  add(9,p=>{
    p.mirror(()=>cabinet(p,36,4,103,32,42,pine,birch,4))
    brushes(p,...p.pt(26,46,43),honey)
    plant(p,...p.pt(17,124,43),8,1,milk)
    floorPlant(p,22,18,14,blush,0)
    cabinet(p,112,5,112,29,38,t.trim,milk,4)
    p.at(...p.pt(183,17,39),()=>bookRow(p,0,0,6,1,98))
    vase(p,...p.pt(213,16,39),lilac)
    shelf(p,t,104,87,70,16)
    easel(p,46,8,l.cycle)
    stool(p,t,61,46)
    for(let j=0;j<4;j++){
      const x=7+j*6,z=158+j*7
      p.block(x,z,1,5,37,52-j*5,[birch,blush,pine,honey][j])
      p.side(x+5,z+2,4,33,45-j*5,cream,oak[2])
    }
  })
  add(25,p=>{
    table(p,65,142,77,42,37,oak)
    p.top(71,147,38,24,25,cream,walnut[1])
    p.star(...p.pt(82,160,38),blush[1],6)
    for(const k of [0,1,2])p.edge([74,164+k*4,38],[90,164+k*4,38],paints[k][1],2)
    stool(p,t,100,181)
  })
}
export function studio(){
  return plan('Sunlit Studio','Paints|Sketching|Treasures',[
    'brushes palette pinkPaint seaPaint paintCup','sketch scissors paper pastels books journal','easelPic vase pothos radio daisies'
  ],[[93,100],[182,76],[186,142]],[
    ['left','worktop',6,58,28,55,43],['back','counter',114,7,60,25,39],
    ['ledge','shelf',126,2,28,13,87],['seat','chair',63,48,22,20,31],['paint','table',96,145,43,35,37],
    ['stool','chair',102,184,22,19,31]
  ],studioScene,{
    cabinets:[['Paint supplies',36,4,103,32,42,true],['Art cupboard',112,5,112,29,38]],
    cat:[111,193,31],startAt:[157,181],
    solids:[[4,36,32,103],[4,151,30,61,44,9],[44,8,65,34],[61,46,26,24,31,9],[7,4,30,30],[112,5,112,29],[65,142,77,42,37,25],[100,181,26,24,31,25]],
    dirt:'paint scrap paint water dust scrap paint bits paint scrap',
    dots:[[49,97],[140,119],[212,107],[81,159,38],[204,186],[148,63],[65,125],[43,161],[167,167],[130,18,39],[127,155,37],[74,114],[52,186],[142,72],[201,78],[17,78,43]]
  })
}

export function watering(p,x,y,Q=pine){
  p.oval(x+11,y-12,6,7,Q[1],ink);p.oval(x+11,y-12,4,5,milk[0],ink)
  p.poly([x-5,y-10,x-18,y-19,x-19,y-17,x-7,y-3],Q[1],ink)
  p.line(x-21,y-18,x-17,y-21,ink,3);p.line(x-20,y-18,x-17,y-20,Q[0])
  p.round(x-10,y-17,21,17,Q[1],ink,4)
  p.oval(x,y-16,10,4,Q[0],ink);p.oval(x,y-16,6,2,Q[3])
  p.line(x-7,y-12,x-7,y-5,Q[0],2)
  p.flower(x+1,y-8,cream,honey[1],2)
}
export function bloom(p,x,y,P=lilac,Q=milk){
  pot(p,x,y,8,Q)
  for(const j of [1,0,2]){
    const u=x+(j-1)*8,v=y-(j===1?32:24+j)
    p.line(x,y-12,u,v,green[3],2)
    leaf(p,u,v+7,j%2===1?5:-4,-1,2,j+1)
    p.flower(u-2,v-2,P[2],honey[1],4)
    p.flower(u-2,v-3,P[0],honey[1],3)
  }
}
function spade(p,x,y){
  p.oval(x-3,y-5,6,5,blue[0],ink)
  p.line(x-3,y-6,x+7,y-21,ink,4);p.line(x-2,y-5,x+8,y-20,birch[0],2)
  p.oval(x+9,y-21,4,4,oak[1],ink);p.oval(x+9,y-21,1,1,milk[0])
}
export function seeds(p,x,y,P=green){
  p.round(x-7,y-18,15,19,P[1],ink)
  p.rect(x-6,y-14,13,10,cream)
  p.flower(x-1,y-11,blush[1],honey[1],2)
  p.rect(x-6,y-16,13,1,P[0])
}
define('watering','Watering can',[22,15],work,'wood',watering)
define('sprout','Baby fern',[13,11],work,'cup',(p,x,y)=>plant(p,x,y,6,2,pine))
define('roses','Sweet peas',[15,12],work,'cup',(p,x,y)=>bloom(p,x,y,blush))
define('pansies','Pansies',[15,12],work,'cup',bloom)
define('daisyPot','Daisy pot',[15,12],work,'cup',(p,x,y)=>plant(p,x,y,7,1,honey,190))
define('clay','Terracotta pots',[16,12],work,'cup',(p,x,y)=>{pot(p,x,y,8,oak);pot(p,x,y-6,8,oak)})
define('seeds','Seed packet',[14,8],work,'unpack',seeds)
define('shovel','Hand trowel',[12,17],work,'wood',spade)
define('teapot','Tea for two',[16,13],work,'cup',(p,x,y)=>watering(p,x,y,blush))

// Sun through the high glass walls of the conservatory.
function conservatory(l,add,image){
  const t=l.t
  add(3,p=>{
    windowArt(p,t,image,7,196,40,86,l.view)
    p.mirror(()=>windowArt(p,t,image,8,226,40,86,(l.view+1)%4))
    for(const flip of [true,false]){
      const paint=()=>{
        for(let i=19;i<(flip?199:230);i+=34){
          p.block(i,3,39,3,5,89,milk)
          p.fade(.35,()=>p.edge([i+3,4,118],[i+18,4,69],white,3))
        }
        for(let i=20;i<(flip?199:230);i+=47)ivy(p,...p.pt(i,9,129),24+i%30)
      }
      if(flip)p.mirror(paint);else paint()
    }
    hanging(p,116,132,35)
    hanging(p,180,132,22)
  })
  add(4,p=>{
    for(let i=0;i<3;i++)p.fade(.22,()=>p.face([[4,43+i*54],[4,62+i*54],[139-i*21,124+i*43],[136-i*21,103+i*43]],white))
    runner(p,56,79,118,42,t.rug)
    for(const b of l.solids)contact(p,...b.slice(0,4))
  })
  add(8,p=>{
    p.mirror(()=>cabinet(p,19,4,120,33,40,green,birch,4))
    cabinet(p,51,6,101,30,38,pine,birch,4)
    for(const [x,z,r,k,Q] of [[20,30,13,2,oak],[16,109,11,0,milk],[17,125,10,1,blush],[68,21,14,0,honey],[139,19,12,1,pine]])plant(p,...p.pt(x,z,x>42?39:41),r,k,Q,x+z)
    floorPlant(p,220,23,16,birch,2)
    floorPlant(p,25,182,17,oak)
    floorPlant(p,48,188,11,milk,1)
    p.block(169,6,2,32,38,5,walnut)
    for(const y of [31,61,91]){
      p.block(168,6,y-4,34,31,4,birch)
      for(const x of [169,197])p.block(x,6,y-29,3,30,26,oak)
    }
    bloom(p,...p.pt(183,19,91),blush,oak)
    ivy(p,...p.pt(174,22,94),35)
  })
  add(28,p=>{
    table(p,80,135,84,41,36,birch)
    bowl(p,...p.pt(93,145,36),blush)
    stool(p,t,103,178)
    roundTable(p,212,90,29,24,birch)
    plant(p,...p.pt(212,90,29),9,2,lilac)
  })
}
export function greenhouse(){
  return plan('Glass Garden','Green things|Potting bench|Fresh flowers',[
    'sprout basil pothos daisyPot seeds','watering clay shovel linen paintCup','pansies roses vase shell clock'
  ],[[77,90],[140,78],[195,152]],[
    ['left','counter',6,49,29,49,41],['back','counter',85,8,40,25,39],['plant','table',106,137,53,36,36],
    ['stool','chair',105,180,21,20,31],['stand','shelf',173,8,24,27,31],['stand2','shelf',173,8,24,27,61]
  ],conservatory,{
    cabinets:[['Potting bench',19,4,120,33,40,true],['Seed cupboard',51,6,101,30,38]],
    cat:[114,190,31],tile:true,
    solids:[[4,19,33,120],[51,6,101,30],[206,6,30,36],[8,163,32,36,53,8],[38,178,21,25,33,8],[168,6,34,35],[80,135,84,41,36,28],[103,178,26,24,31,28],[196,74,32,32,29,28]],
    dirt:'soil leaf water soil leaf soil scrap leaf water leaf',
    dots:[[65,138],[178,87],[151,159,36],[114,92],[191,49],[86,54],[57,179],[176,120],[214,179],[47,104],[21,71,41],[113,158,36],[205,126],[75,114],[155,101],[119,192,31]]
  })
}
