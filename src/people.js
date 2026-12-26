import { Pen, trim, ink, dark, cream, white, honey, oak, birch, walnut, milk, green, blush, pine, blue, lilac } from './pixel.js'
import { cat } from './props.js'

export const pets=['Cat','Dog','Bunny','Turtle','Parakeet','No pet']
export {woman,looks,outfits,age} from './character.js'

const companions=new Map()
export function companion(type,frame=0){
  if(!type||type==='No pet')return null
  const key=type+frame
  if(companions.has(key))return companions.get(key)
  const p=new Pen(80,64,40,51),happy=frame===2,up=frame===1
  const eye=(x,y)=>{
    if(happy)p.path([x-2,y,x,y-2,x+2,y],ink)
    else{p.oval(x,y,1,2,ink);p.dot(x-1,y-1,white)}
  }
  if(type==='Cat')cat(p,0,0,frame)
  else{
    p.fade(.22,()=>p.oval(0,0,type==='Parakeet'?10:16,4,dark))
    if(type==='Dog'){
      p.path([-7,-5,-14,-7,-18,up?-8:-13,-17,up?-12:-16],ink,5)
      p.path([-7,-4,-13,-6,-17,up?-7:-12,-16,up?-11:-15],milk[0],3)
      p.oval(-3,-7,12,8,oak[1],ink)
      p.oval(-5,-9,8,5,honey[1])
      for(let x of [-9,3,10])p.round(x-3,-5,8,6,milk[0],ink)
      p.rect(0,-10,12,4,pine[1],ink);p.dot(5,-7,honey[0],2)
      p.at(6,up?-18:-17,()=>{
        for(let i of [-1,1])p.poly([i*8,-8,i*12,-1,i*15,-12,i*10,-12],oak[1],ink)
        p.oval(0,0,12,10,oak[1],ink);p.oval(-1,-2,10,7,honey[1])
        p.oval(0,4,9,5,milk[0]);p.oval(0,0,3,7,milk[0])
        eye(-6,0);eye(6,0)
        p.oval(0,3,2,1,ink)
        if(happy)p.round(-2,5,5,6,blush[1],ink)
        p.path([-4,5,-2,6,0,5,2,6,4,5],ink)
      })
    }else if(type==='Bunny'){
      p.oval(-12,-8,5,5,white,ink);p.oval(-4,-8,11,9,milk[1],ink)
      p.oval(-5,-9,9,7,milk[0])
      p.at(5,up?-17:-16,()=>{
        for(let i of [-1,1]){
          p.oval(i*5,-13,4,10,milk[0],ink);p.oval(i*5,-13,2,7,blush[0])
        }
        p.oval(0,0,10,9,milk[0],ink)
        eye(-5,0);eye(5,0)
        p.dot(-8,3,blush[0],3,2);p.dot(6,3,blush[0],3,2);p.dot(-1,2,blush[2],3,2)
        p.path([-2,5,0,4,2,5],ink)
        p.flower(-9,-7,lilac[0],honey[1],2)
      })
      for(let x of [-7,2,9])p.oval(x,-2,4,3,milk[0],ink)
    }else if(type==='Turtle'){
      for(let x of [-9,2])p.oval(x,-2,4,3,green[1],ink)
      p.oval(-3,-8,12,9,green[2],ink)
      p.oval(-5,-10,8,6,green[1])
      for(let [x,y] of [[-5,-12],[-11,-9],[1,-9],[-6,-6]])p.oval(x,y,2,2,green[0])
      p.round(-15,-7,23,5,honey[0],ink)
      p.oval(10,up?-10:-8,7,6,green[0],ink)
      eye(12,up?-11:-9)
      p.flower(-4,-17,blush[1],honey[0],2)
    }else{
      for(const x of [-3,2])p.rect(x,-7,3,8,honey[1],dark)
      p.poly([-3,-10,-16,-4,-13,-1,3,-3],blue[2],ink)
      p.at(1,up?-1:0,()=>{
        p.oval(-1,-12,9,10,pine[0],ink)
        p.oval(1,-20,9,9,honey[0],ink)
        p.oval(-5,-12,5,8,pine[2],ink)
        p.oval(-5,-14,4,5,pine[1]);p.dot(-7,-16,pine[4],3,1)
        p.poly([9,-21,14,-19,9,-16],honey[1],ink)
        eye(5,-21);p.dot(0,-18,blush[1],4,2)
      })
    }
  }
  const art=trim(p)
  companions.set(key,art)
  return art
}
