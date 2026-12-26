import { Pen, trim, ink, dark, oak, birch, walnut, milk, blush, cream, white, blue, honey, lilac, pine, green } from './pixel.js'
import { lamp,clock,mug,frame,stack,plant } from './props.js'
const items=new Map()
export const itemFor=id=>items.get(id)
export const allItems=()=>Array.from(items.values())
export function define(id,name,size,tags,material,paint){
  items.set(id,{id,name,w:size[0],d:size[1],tags:tags.split(' '),material,paint})
}
const art=new Map()
export function sprite(id,flip=false){
  const key=id+':'+(+!!flip)
  if(!art.has(key)){
    const p=new Pen(116,116,58,88),def=itemFor(id)
    const paint=()=>def.paint(p,0,0)
    if(flip)p.mirror(paint)
    else paint()
    art.set(key,trim(p,2))
  }
  return art.get(key)
}
export function toy(p,x,y,P=milk,bunny=true){
  const ear=bunny?11:3
  for(const side of [-1,1]){
    p.oval(x+side*6,y-24,4,ear,P[1],ink)
    p.oval(x+side*6,y-24,2,ear-2,'#f79691')
  }
  p.oval(x,y-8,8,8,P[1],ink)
  p.oval(x,y-7,5,6,P[4])
  for(const side of [-1,1]){
    p.oval(x+side*8,y-9,3,4,P[0],ink)
    p.oval(x+side*5,y-3,4,3,P[0],ink)
    p.dot(x+side*5-1,y-4,P[2],3,2)
  }
  p.oval(x,y-18,10,8,P[1],ink)
  p.oval(x-1,y-19,8,6,P[0])
  p.oval(x-1,y-15,4,3,P[4])
  for(let i of [-5,3]){
    p.dot(x+i,y-19,ink,2,3);p.dot(x+i,y-19,'#874d58')
    p.dot(x+i-1,y-15,'#f68d88',3,1)
  }
  p.dot(x-2,y-17,dark,3,1);p.dot(x-1,y-16,dark)
  p.oval(x-3,y-10,3,2,blush[1],ink);p.oval(x+2,y-10,3,2,blush[1],ink)
  p.dot(x-1,y-11,blush[2],2,3)
}
function bra(p,x,y,P){
  p.at(x,y-3,()=>{
    for(const s of [-1,1]){
      const strap=[s*11,-7,s*12,-16,s*11,-19,s*8,-20,s*7,-18,s*6,-10]
      p.path(strap,ink,2);p.path(strap,P[1])
    }
    p.round(-14,-11,30,12,P[2],ink,2)
    p.line(-12,-2,13,-2,P[0])
    for(const i of [-7,7]){
      p.oval(i,-8,7,6,P[1],ink)
      p.oval(i-1,-9,5,4,P[0])
      p.line(i-4,-11,i+2,-12,P[4],1,2)
      p.line(i-4,-6,i+3,-5,P[2],1,2)
    }
    p.dot(-2,-8,P[4],2,2);p.dot(1,-8,P[4],2,2);p.dot(0,-7,P[3])
  })
}
function thong(p,x,y,P){
  p.at(x,y-1,()=>{
    p.poly([-13,-15,-7,-14,0,-13,7,-14,13,-15,13,-11,7,-9,2,-2,1,0,-1,0,-2,-2,-7,-9,-13,-11],P[0],ink)
    p.path([-12,-13,-3,-11,3,-11,12,-13],P[2],2)
    p.poly([-6,-11,6,-11,0,-1],P[1])
    p.path([-7,-10,-1,-2,1,-2,7,-10],P[2])
    p.dot(-3,-11,white,2,2);p.dot(1,-11,white,2,2);p.dot(-1,-10,P[3],2,2)
    p.line(-3,-8,0,-4,P[4],1,2)
  })
}
export function folded(p,x,y,P=pine){
  p.at(x,y-2,()=>{
    p.block(-8,-6,0,16,12,4,P)
    p.block(-8,-6,4,16,12,4,P)
    p.edge([-7,6,2],[7,6,2],P[0])
    p.edge([8,-5,2],[8,5,2],P[3])
    p.path([-11,-8,-3,-3,0,-4,-7,-9],P[2])
    p.path([0,-14,0,-11,4,-10,7,-11],P[3])
    p.flower(2,-7,cream,P[2])
  })
}
export function socks(p,x,y,P=blush){
  for(const i of [-5,5])p.at(x+i,y+(i>0?-2:0),()=>{
    p.poly([-2,-18,6,-18,5,-4,1,0,-6,0,-8,-3,-6,-7,-3,-8],P[0],ink)
    p.dot(-1,-16,P[2],6,2);p.dot(-1,-13,P[1],6,2)
    p.dot(-6,-5,P[1],3,4);p.dot(1,-7,P[2],4,3)
    p.heart(1,-10,cream)
  })
}
export function headset(p,x,y,P=lilac){
  p.path([x-11,y-7,x-11,y-14,x-8,y-19,x-3,y-22,x+4,y-22,x+9,y-18,x+11,y-13,x+11,y-7],ink,4)
  p.path([x-10,y-8,x-10,y-13,x-7,y-18,x-2,y-21,x+5,y-21,x+10,y-17,x+12,y-12,x+12,y-7],P[0],2)
  for(let i of [-8,10]){
    p.round(x+i-4,y-13,9,14,P[1],ink,3)
    p.oval(x+i,y-6,3,5,P[2],ink)
    p.oval(x+i,y-6,2,3,P[0])
  }
}
export function radio(p,x,y,P=pine){
  p.at(x,y-2,()=>{
    p.path([-7,-11,-7,-20,5,-14,5,-5],ink,3)
    p.path([-6,-11,-6,-19,6,-13,6,-6],birch[0])
    p.block(-11,-4,0,22,8,14,P)
    p.front(-9,4,2,10,10,P[3],ink)
    for(let j=0;j<4;j++)p.edge([0,4,3+j*2],[-8,4,3+j*2],P[1])
    p.front(3,4,7,6,4,cream,ink)
    p.front(6,4,8,1,2,blush[2])
    p.oval(1,-1,2,2,cream,ink)
    p.oval(5,1,2,2,cream,ink)
  })
}
export function jewel(p,x,y,P=blush){
  p.at(x,y-2,()=>{
    p.block(-8,-5,0,16,10,6,P)
    p.block(-8,-5,6,16,10,3,P)
    p.front(-2,5,3,4,4,honey[0],dark)
    p.heart(0,-9,cream)
  })
}
export const generic='desk dresser shelf table nightstand counter'
const linen='drawer bed chair'
define('bun','Bunny',[13,12],'bed chair shelf','plush',(p,x,y)=>toy(p,x,y))
define('bear','Honey bear',[14,12],'bed chair shelf','plush',(p,x,y)=>toy(p,x,y,birch,false))
define('clock','Alarm clock',[12,10],generic,'wood',clock)
define('photo','Harbor photo',[14,8],generic,'wood',frame)
define('pothos','Little pothos',[13,12],generic+' sill','cup',(p,x,y)=>plant(p,x,y,6,0,milk))
define('books','Paperbacks',[15,11],generic,'plush',stack)
define('braLilac','Lilac bra',[17,12],'drawer','soft',(p,x,y)=>bra(p,x,y,lilac))
define('thongPeach','Peach thong',[14,10],'drawer','soft',(p,x,y)=>thong(p,x,y,blush))
define('braTeal','Seafoam bra',[17,12],'drawer','soft',(p,x,y)=>bra(p,x,y,pine))
define('thongBlue','Periwinkle thong',[14,10],'drawer','soft',(p,x,y)=>thong(p,x,y,blue))
define('socks','Striped socks',[14,10],linen,'soft',socks)
define('knit','Favorite sweater',[16,13],linen+' shelf','plush',folded)
define('mug','Daisy mug',[11,10],generic,'cup',mug)
define('headset','Headphones',[16,10],generic+' bed','plush',headset)
define('trinkets','Jewelry box',[16,10],generic,'wood',jewel)
define('radio','Pocket radio',[22,9],generic,'wood',radio)
define('journal','Travel journal',[16,11],generic+' bed','plush',(p,x,y)=>stack(p,x,y,1,4))
