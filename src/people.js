import { Pen, trim, ink, dark, cream, white, honey, oak, birch, walnut, milk, green, blush, pine, blue, lilac } from './pixel.js'
import { cat } from './props.js'

export const pets=['Cat','Dog','Bunny','Turtle','Parakeet','No pet']
export const looks=[
  ['#ffdcab','#ed9c7a','#e87d69','#703f46','#9d5241','#d7814a',honey],
  ['#b86c4c','#91444a','#e58863','#362539','#523043','#7c4649',pine],
  ['#ffdeb2','#e79776','#ef8a74','#94504a','#df8d43','#ffd27a',blush],
  ['#e8a372','#bd6257','#ee836c','#442a44','#613c52','#986154',lilac],
  ['#fed39e','#df8e79','#ed877b','#3e293d','#48334d','#735164',pine],
  ['#eeb286','#c6735b','#db7166','#873546','#b24a37','#f18042',honey]
]
const denim=['#92d0dd','#5f9bbd','#436393','#3f416b','#d3f7f3']
const actors=new Map()
// All poses are painted against the same ground pivot. Limb motion and cargo
// are independent of the walking direction and the head's two-pixel bounce.
export function girl(look=0,dir=1,back=false,step=0,pose='idle',blink=false,cargo=null){
  if(back||!['carry','put','offer'].includes(pose))cargo=null
  const key=[look,dir,back,step,pose,blink,cargo?.id].join('-')
  if(actors.has(key))return actors.get(key)
  const p=new Pen(68,76,34,67)
  const [skin,shade,pink,low,hair,shine,shirt]=looks[look]||looks[0]
  const lifting=pose==='lift',placing=pose==='put',reach=pose==='offer'||pose==='reach',carry=pose==='carry'||placing||pose==='offer'
  const bend=placing||lifting||pose==='wipe'
  const side=dir!==0,stride=[0,1,0,-1][step],lean=pose==='wipe'?4+stride*2:bend?4:reach?3:step?1:0
  const y=bend?6:step%2?-1:0
  const parcel=(x,y)=>{
    p.round(x-10,y-13,21,15,oak[1],ink)
    p.rect(x-9,y-12,16,12,birch[1])
    p.rect(x-10,y-14,21,4,birch[0],ink)
    p.rect(x-2,y-13,5,4,milk[1])
    p.heart(x-1,y-5,blush[2])
    if(cargo)p.oval(x,y-13,9,2,walnut[2],ink)
    p.dot(x+7,y-9,oak[2],1,9)
    p.line(x-9,y,x+7,y,oak[2])
  }
  p.fade(.25,()=>p.oval(0,0,13,5,ink))
  const paint=()=>{
    if(back&&carry)parcel(9+lean,-16+y-(reach?8:0))
    for(const i of [1,-1]){
      const dx=i*(side?3:4)+i*stride*4
      const dy=(side&&i>0?-1:0)-(i*stride<0?3:0)
      p.line(i*3-4,-14+y,dx-4,-6+dy,ink,8)
      p.line(i*3-3,-14+y,dx-3,-6+dy,denim[i<0?1:2],6)
      p.round(dx-4,dy-6,9,7,blush[2],ink)
      p.rect(dx-3,dy-5,5,3,blush[1])
      p.rect(dx-3,dy-1,7,1,cream)
      p.dot(dx-1,dy-5,cream,3,1)
      p.rect(dx-4,dy-9,8,4,denim[0],denim[3])
    }
    const arm=(i)=>{
      const wave=pose==='wave'&&i<0
      const handX=reach?(i===1?17:5):wave?-16-stride*2:carry?(back?12+i*2:i===1?18:1):bend?10+5*i:i*(9-stride*4)
      const handY=reach?-24:wave?-26+stride:carry?-14:bend?-8:-12+(i*stride<0?-3:0)
      p.line(i*6-3,-24,handX-3,handY-3,ink,7)
      p.line(i*6-2,-23,handX-2,handY-3,shirt[1],5)
      p.line(i*6-2,-23,handX-2,handY-6,shirt[0],3)
      p.round(handX-3,handY-3,7,6,skin,ink)
      p.dot(handX-2,handY+1,shade,4,1)
    }
    p.at(lean,y,()=>{
      arm(1)
      p.round(-8,-27,16,17,shirt[1],ink,3)
      p.rect(-7,-24,13,5,shirt[0])
      p.round(-8,-19,16,10,denim[1],ink)
      for(const i of [-5,3]){
        p.rect(i,-25,3,8,denim[2]);p.dot(i,-22,denim[0],2,4)
        p.dot(i,-19,honey[0],2)
      }
      p.dot(-7,-14,denim[2],14,4)
      p.rect(-4,-16,8,5,denim[0],denim[2])
      p.dot(-3,-15,denim[1],6,2)
      if(!back&&carry)parcel(9,reach?-18:-9)
      if(pose==='wipe'){
        p.round(6+stride*3,-9,15,6,pine[0],ink);p.dot(10+stride*3,-8,pine[4],6,1)
      }
      if(pose!=='wave')arm(-1)
      if(!back&&carry)p.dot(16,reach?-24:-16,skin,3,3)
    })
    p.at(lean+(bend?3:0),y+(bend?3:0),()=>{
      for(const i of [-1,1]){
        const x=i*13-(side?2:0),a=i===-1?stride:0
        p.oval(x,-34+a,6,7,low,ink)
        p.oval(x-1,-34+a,4,6,hair)
        p.oval(x-1,-37+a,2,2,shine)
        p.path([x,-31+a,x-i,-26+a,x+3*i,-24+a],ink,3)
        p.path([x,-31+a,x-i,-26+a,x+2*i,-25+a],hair,2)
        p.round(x-2,-41+a,6,5,blush[1],ink)
        p.dot(x,-40+a,cream,2)
      }
      p.oval(-1,-40,14,13,low,ink)
      p.oval(-2,-42,12,10,hair)
      if(!back){
        const shift=side?3:0
        p.oval(shift-1,-35,12,11,shade,ink)
        p.oval(shift,-36,11,10,skin)
        p.round(shift-9,-36,20,10,skin,null,4)
        p.oval(shift-11,-33,3,4,skin,low)
        p.dot(shift-12,-34,shade,2,2)
        for(const i of [-1,1]){
          const eye=shift+i*5+(side?1:0)
          if(blink)p.line(eye-1,-33,eye+1,-33,ink)
          else{
            p.round(eye-1,-36,3,5,'#422938',null,1)
            p.dot(eye-1,-35,white);p.dot(eye,-32,low)
          }
          p.rect(eye+i*2-2,-31,4,2,pink)
          p.dot(eye+i*2,-31,cream)
        }
        p.path([shift-1,-31,shift,-30,shift+1,-30,shift+2,-31],dark)
        p.poly([-13,-40,-10,-47,0,-50,9,-47,12,-42,13,-37,10,-38,6,-42,7,-38,1,-39,-3,-43,-2,-39,-7,-37,-8,-32,-10,-35,-13,-37],low,low)
        p.poly([-13,-41,-10,-47,-5,-50,4,-50,10,-46,12,-40,7,-44,6,-40,3,-41,-2,-44,-6,-40,-9,-39,-11,-36],hair)
        p.path([-4,-48,-1,-46,0,-43,3,-41],shine)
      }else{
        p.oval(-1,-36,13,11,low,ink)
        p.oval(-2,-40,12,12,hair)
        for(let i=-10;i<11;i+=4)p.line(i,-35+Math.abs(i)*.2,i-1,-30+Math.abs(i)*.15,low,2)
        p.path([-1,-50,0,-44,-1,-37],low)
      }
      p.path([-11,-44,-8,-47,-5,-47],shine,2)
      p.dot(5,-48,shine,3,1);p.dot(8,-46,shine,2)
      p.flower(-11,-41,white,honey[1],2)
    })
    if(cargo){
      const c=cargo.art.c,k=Math.min(1,18/c.width,20/c.height)
      const rim=y-(reach?29:20)
      p.blit(c,lean+12-c.width*k/2,rim-c.height*k,k)
      p.line(lean+2,rim,lean+17,rim,honey[0],2)
      p.line(lean+2,rim+1,lean+17,rim+1,dark)
    }
    if(pose==='wave')p.at(lean,y,()=>arm(-1))
  }
  if(dir<0)p.mirror(paint);else paint()
  const art=trim(p)
  if(actors.size>=225)actors.delete(actors.keys().next().value)
  actors.set(key,art)
  return art
}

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
