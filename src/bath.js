import { ink,dark,oak,walnut,birch,blush,pine,honey,milk,green,blue,cream,white,lilac,random } from './pixel.js'
import { plant,ivy,stack,bookRow,lamp,frame,pot } from './props.js'
import { windowArt,poster,stringLight,hanging,mirror } from './room.js'
import { legs,contact,shelf } from './furniture.js'
import { cabinet,table,canister,bottle,sink,tileWall,runner } from './kitchen.js'
import { define,folded } from './items.js'
import { plan,orb,pillow,tallLight,mat,vase,nightSky,roundTable,floorPlant } from './shared.js'

export function duck(p,x,y){
  p.oval(x,y-6,11,6,honey[1],ink)
  p.poly([x+5,y-8,x+12,y-12,x+11,y-5,x+5,y-3],honey[0],dark)
  p.oval(x-6,y-14,7,7,honey[0],ink)
  p.oval(x-13,y-12,5,2,blush[1],ink)
  p.dot(x-9,y-16,ink,2)
  p.oval(x+2,y-6,5,3,honey[0],honey[2])
  p.dot(x-7,y-12,blush[0],3,1)
  p.dot(x-6,y-19,cream,4,1)
}
export function lotion(p,x,y,P=pine,style=0){
  p.round(x-7,y-19,14,20,P[1],ink,4)
  p.line(x-5,y-15,x-5,y-5,P[0],2)
  p.line(x+4,y-14,x+4,y-4,P[2],2)
  p.rect(x-2,y-23,5,6,P[0],ink)
  if(style===1)p.round(x-4,y-24,9,6,honey[0],ink,1)
  else p.round(x-8,y-26,13,5,milk[0],ink,1)
  p.round(x-5,y-14,10,10,milk[0],P[3])
  p.flower(x-1,y-9,P[2],honey[1])
}
function brushCup(p,x,y){
  for(const i of [-1,1]){
    p.line(x+i*2,y-9,x+i*5,y-25,ink,4)
    p.line(x+i*2+1,y-9,x+i*5+1,y-25,i===1?pine[0]:blush[0],2)
    p.rect(x+i*6,y-27,5,8,white,dark)
  }
  pot(p,x,y,7,blue,10)
  p.heart(x,y-6,cream)
}
function soap(p,x,y){
  p.oval(x,y-3,12,5,pine[1],ink)
  p.oval(x,y-5,12,5,cream,dark)
  p.round(x-8,y-12,16,10,blush[1],ink,4)
  p.oval(x,y-10,7,3,blush[0]);p.dot(x-4,y-11,white,6,1)
}
function dryer(p,x,y){
  p.poly([x-2,y-17,x+3,y-17,x+6,y-1,x+2,y],blush[2],ink)
  p.poly([x-15,y-20,x-2,y-22,x+5,y-24,x+6,y-11,x-14,y-13],blush[0],ink)
  p.oval(x+5,y-18,8,8,blush[1],ink)
  p.oval(x+7,y-18,5,6,ink)
  for(let j=-1;j<=1;j++)p.line(x+4,y-18+j*3,x+10,y-18+j*3,blush[2])
  p.dot(x+1,y-8,cream,2)
}
export function towels(p,x,y,P=lilac){
  for(const [j,Q] of [[0,P],[1,milk],[2,P]]){
    p.round(x-15+j%2,y-j*6-7,29,9,Q[1],ink,3)
    p.round(x-14,y-j*6-9,27,6,Q[0],Q[2],2)
    p.dot(x-10,y-j*6-7,Q[4],2,6)
    p.dot(x+9,y-j*6-5,Q[2],4,1)
  }
}
function perfume(p,x,y){
  p.round(x-7,y-13,15,14,lilac[1],ink,3)
  p.oval(x,y-14,6,2,lilac[0],ink)
  p.rect(x-3,y-20,7,5,honey[0],ink)
  p.oval(x,y-22,5,4,blush[0],ink)
  p.dot(x-5,y-10,white,2,7)
  p.flower(x,y-7,cream,honey[0])
}
const zone='counter shelf table',bathTags='tub counter shelf'
define('duck','Rubber duck',[15,12],bathTags,'soft',duck)
define('soap','Rose soap',[16,11],bathTags,'cup',soap)
define('pump','Hand wash',[12,11],zone,'cup',lotion)
define('brushCup','Toothbrushes',[12,11],zone,'cup',brushCup)
define('hairdryer','Hair dryer',[18,12],zone,'wood',dryer)
define('perfume','Perfume',[12,10],zone+' dresser','cup',perfume)
define('towels','Bath towels',[20,14],zone+' rack bench','plush',towels)
define('shampoo','Shampoo',[12,10],bathTags,'wood',(p,x,y)=>lotion(p,x,y,blush,1))
define('salts','Bath salts',[12,11],bathTags,'cup',(p,x,y)=>canister(p,x,y,lilac,14,1))
define('towelsBlue','Beach towels',[21,13],zone+' rack','soft',(p,x,y)=>towels(p,x,y,pine))
define('linen','Linen cloths',[16,12],zone+' rack drawer','plush',(p,x,y)=>folded(p,x,y,milk))

function tub(p,x,z){
  const w=99,d=47
  for(const a of [x+7,x+w-14])for(const b of [z+6,z+d-12])p.block(a,b,0,6,6,12,oak)
  p.block(x+3,z+3,7,w-6,d-6,23,milk)
  p.front(x+7,z+d-3,10,w-14,14,milk[1],milk[2])
  for(let i=0;i<6;i++)p.flower(...p.pt(x+13+i*14,z+d-3,16),cream,blue[0],2)
  p.block(x,z,28,w,d,7,milk)
  p.top(x+5,z+5,35,w-10,d-10,blue[2],dark)
  p.top(x+8,z+8,35,w-16,d-16,'#67bfc8',blue[3])
  for(let i=0;i<25;i++){
    const a=x+12+Math.floor((i*153)%69),b=z+12+Math.floor(i*13%24)
    p.edge([a,b,35],[a+6,b,35],'#a2eef1')
    if(i%3===0)p.oval(...p.pt(a,b,35),2,2,'#a0dfeb',cream)
  }
  const a=random(46)
  for(let i=0;i<37;i++){
    const [u,v]=p.pt(x+12+a()*20+(i%2)*57,z+10+a()*24,35)
    const r=1+Math.floor(a()*4)
    p.oval(u,v,r,r,white,blue[0])
  }
  const [u,v]=p.pt(x+9,z+6,35)
  p.path([u,v,u,v-50,u+6,v-62,u+20,v-62,u+25,v-57,u+25,v-53],ink,5)
  p.path([u+1,v,u+1,v-50,u+7,v-61,u+20,v-61,u+26,v-56,u+26,v-53],honey[0],3)
  p.oval(u+27,v-51,10,5,honey[1],ink)
  p.oval(u+27,v-49,9,3,cream,ink)
  for(let i=-2;i<=2;i++)p.dot(u+26+i*3,v-49,walnut[2])
  p.block(x+w-33,z-1,36,13,d+2,3,birch)
  p.front(x+w-31,z+d+1,20,10,17,blush[1],dark)
  for(const h of [22,24])p.edge([x+w-30,z+d+1,h],[x+w-22,z+d+1,h],cream)
}
function washroom(l,add,img){
  const t=l.t
  add(3,p=>{
    tileWall(p,0,241,8,80,blue)
    p.mirror(()=>tileWall(p,0,208,5,74,pine))
    windowArt(p,t,img,74,99,61,53,l.view)
    mirror(p,90,87,milk)
    poster(p,136,73,28,36,1)
    stringLight(p,false,38,170,130,12)
    hanging(p,52,124,18)
    hanging(p,195,117,26)
  })
  add(4,p=>{
    mat(p,59,93,56,90,t.cloth,milk,0)
    runner(p,59,45,84,29,t.rug)
    for(const q of [[3,91,48,99],[50,5,84,32],[168,6,65,28]])contact(p,...q)
  })
  add(10,p=>{
    p.mirror(()=>tub(p,91,5))
    cabinet(p,51,4,82,33,45,pine,birch,3)
    p.at(0,-46,()=>sink(p,91,22))
    cabinet(p,171,6,60,26,36,t.trim,birch,3)
    for(let h of [66,98]){
      p.block(171,5,h-3,60,24,4,birch)
      p.block(171,5,h-29,4,23,26,t.wall)
      p.block(227,5,h-29,4,23,26,t.wall)
    }
    p.at(...p.pt(213,17,67),()=>towels(p,0,0,honey))
    plant(p,...p.pt(184,17,100),8,0,blush)
    ivy(p,...p.pt(177,21,99),31,-1)
    floorPlant(p,23,37,14,oak,2)
    roundTable(p,212,59,23,24,t.wall)
  })
}
export function bath(){
  return plan('Bubble Bath','Bath time|Vanity|Fresh linen',[
    'duck shampoo soap salts shell','perfume brushCup hairdryer pump trinkets','towels linen towelsBlue candle pothos'
  ],[[114,93],[172,111],[172,163]],[['water','tub',14,100,30,76,36],['vanity','counter',51,5,21,31,46],['vanityR','counter',110,5,23,31,46],['top','shelf',198,7,29,20,99],['rack','rack',176,7,27,21,67],['space','shelf',177,8,49,20,37],['mat','mat',63,90,48,81,0],['tiny','table',201,48,22,22,23,25]],washroom,{
    cabinets:[['Vanity',51,4,82,33,45],['Linen cabinet',171,6,60,26,36]],
    cat:[207,139,0],solids:[[5,91,47,99,36,10],[51,4,82,33],[171,6,60,26],[6,23,31,32],[196,43,32,32,23,10]],
    tile:true,dirt:'water dust water scrap paw water wrapper water leaf water',
    dots:[[137,131],[213,96],[81,77],[76,157],[147,187],[185,151],[145,56],[109,181],[201,34,37],[97,116],[111,27,46],[173,95],[210,185],[70,114],[155,155],[177,64]]
  })
}
