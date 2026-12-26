import {Pen,trim,ink,honey,cream,blush,oak,birch,milk,pine} from './pixel.js'
import {looks,outfits,legs,torso,section,stitch} from './wardrobe.js'
import {hairBehind,face} from './portrait.js'
export {looks,outfits}
export const age=20

// Ground pivot for all actions. Outfit and portrait are independently selected.
const frames=new Map()
const gait=[0,.72,1,.72,0,-.72,-1,-.72]
function model(look,out,dir,back,step,pose,blink,effort){
  const fit=outfits[out]||outfits[0],s=looks[look]||looks[0]
  const bend=['put','lift','wipe'].includes(pose),reach=pose==='reach'||pose==='offer'
  const still=bend||reach||pose==='wave',wave=pose==='wave',carry=pose==='carry'
  const side=!!dir
  const cycle=still?0:gait[step%8],heel=still||!step?0:gait[(step+2)%8]
  const bounce=cycle?Math.abs(cycle)>.9?-2:-1:0
  const sy=-52+(bend?Math.round(15*effort):reach?-Math.round(2*effort):bounce)
  const lean=bend?(4+Number(pose==='wipe')*gait[step*2%8]*2)*effort:reach?3*effort:side?1:0
  return {look,out,s,fit,effort,bend,reach,wave,carry,pose,side,cycle,back,heel,lean,blink,step,sy,hip:sy+18}
}
function arm(p,m,i){
  const {fit,s,side,cycle,pose,wave,step,reach,bend,carry,back,out}=m
  const T=fit.top,near=i<0
  const shoulder=[i*(side?8:9),3],swing=-i*cycle
  let elbow=[i*(side?10:12)+swing*3,13],hand=[i*11+swing*(side?10:3),23-Math.abs(swing)*3]
  const raised=wave&&near
  if(raised){
    elbow=[-18,9];hand=[-23+gait[step%4*2]*3,-4]
  }else if(reach){
    elbow=near?[0,11]:[15,9]
    hand=near?[11,8]:[22,4]
  }else if(carry){
    elbow=near?[-8,15]:[17,16]
    hand=near?[2,21]:[20,21]
  }else if(bend){
    const d=pose==='wipe'?gait[step%4*2]*3:0
    elbow=near?[0,17]:[13,15]
    hand=near?[9+d,29]:[19+d,28]
  }else if(!side&&!step&&i===1){
    elbow=[15,12];hand=[10,18]
  }
  if((bend||reach)&&m.effort<1){
    const relax=(joint,x,y)=>[x+(joint[0]-x)*m.effort,y+(joint[1]-y)*m.effort]
    elbow=relax(elbow,i*10,13);hand=relax(hand,i*10,21)
  }
  const at=n=>{
    const a=n<=10?shoulder:elbow,b=n<=10?elbow:hand,t=n<=10?n/10:(n-10)/10
    return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  }
  const sleeve=fit.sleeve,cuff=at(sleeve)
  const skin=near||!side?s.skin:s.shade
  section(p,elbow,hand,2.6,1.85,skin)
  if(sleeve<10)section(p,shoulder,elbow,3,2.5,skin)
  p.oval(...elbow,2,2,skin)
  section(p,shoulder,at(Math.min(10,sleeve)),3.6,3.4,T[1])
  if(sleeve>10){
    section(p,elbow,cuff,3.5,3.1,T[1])
    p.oval(...elbow,3,3,T[1])
  }
  p.oval(...shoulder,3,3,T[1],ink)
  stitch(p,[shoulder[0]-1,shoulder[1]-1],at(Math.min(8,sleeve-1)),T[0],3)
  if(sleeve>=10)stitch(p,elbow,cuff,T[0],2)
  if(out===0)stitch(p,[shoulder[0]-1,shoulder[1]-2],at(4),T[4])
  if(out===5||out===4)for(let u=3;u<=sleeve;u+=4){
    const [x,y]=at(u)
    p.line(x-2,y,x+2,y,out===4?'#344565':T[3],out===4?2:1)
  }
  const [cx,cy]=cuff
  if(out===2)p.oval(cx,cy-1,4,3,T[0],T[3])
  else if(out===1||out===3||out===5)p.round(cx-3,cy-2,7,4,T[0],T[3],1)
  else if(out===0)p.line(cx-2,cy,cx+2,cy,cream)
  const [x,y]=hand
  p.round(x-2,y-2,5,raised?7:6,skin,ink,2)
  if(raised){
    p.round(x+2,y,3,4,s.skin,ink,1)
    p.line(x+1,y+1,x+1,y+3,s.skin)
  }
  p.dot(x-1,y-1,s.skin,2,3);p.dot(x-1,y+2,s.shade,2,1)
  if(near&&!carry&&!bend&&out!==3){
    const wrist=at(18)
    p.line(wrist[0]-1,wrist[1],wrist[0]+1,wrist[1],out===4?blush[2]:honey[1],1)
  }
}
function parcel(p,m,cargo){
  const x=11,y=29
  p.round(x-11,y-14,23,16,oak[1],ink,2)
  p.rect(x-10,y-13,17,13,birch[1])
  p.round(x-12,y-16,25,5,birch[0],ink,1)
  p.rect(x-2,y-15,5,5,milk[1])
  p.heart(x-1,y-6,blush[2])
  p.dot(x+7,y-10,oak[2],1,10)
  p.line(x-10,y,x+8,y,oak[2])
  if(cargo){
    p.oval(x,y-15,10,2,'#8c4946',ink)
    const c=cargo.art.c,k=Math.min(1,20/c.width,21/c.height)
    p.blit(c,x-c.width*k/2,y-14-c.height*k,k)
    p.line(x-10,y-14,x+10,y-14,honey[0],2)
    p.line(x-10,y-13,x+10,y-13,ink)
  }
  p.round(x+8,y-8,5,5,m.s.skin,ink,2)
}

export function woman(look=0,dir=1,back=false,step=0,pose='idle',blink=false,cargo=null,outfit=look,effort=1){
  if(pose!=='carry')cargo=null
  const key=[look,outfit,dir,+back,step,pose,+blink,cargo?.id,effort].join('/')
  if(frames.has(key))return frames.get(key)
  const m=model(look,outfit,dir,back,step,pose,blink,effort)
  const p=new Pen(104,110,52,96)
  const {s,sy,lean,bend,reach,carry,wave}=m
  const draw=()=>{
    p.fade(.25,()=>p.oval(0,0,14,5,ink))
    legs(p,m)
    const hx=(bend?5:reach?2:0)*effort+(m.side?1:0),hy=bend?2*effort:0
    p.at(lean,sy,()=>{
      if(back&&carry)parcel(p,m,cargo)
      if(!back)p.at(hx,hy,()=>hairBehind(p,m))
      arm(p,m,1)
      if(!m.side&&!wave&&!bend&&!carry&&!reach)arm(p,m,-1)
      p.poly([-4,-7,4,-7,4,0,6,2,0,5,-5,2,-3,0],s.shade,ink)
      p.rect(-2,-4,6,7,s.skin)
      torso(p,m)
      if(pose==='wipe'&&effort>.55)p.round(3+gait[step%4*2]*4,29,18,6,pine[0],ink,2)
      if(!back&&carry)parcel(p,m,cargo)
      if(m.side||bend||carry||reach||wave)arm(p,m,-1)
      p.at(hx,hy,()=>{
        if(back)hairBehind(p,m)
        face(p,m)
      })
    })
  }
  if(dir<0)p.mirror(draw);else draw()
  const art=trim(p)
  trace(art)
  if(frames.size>=300)frames.delete(frames.keys().next().value)
  frames.set(key,art)
  return art
}

// Restore a one-pixel rim where a light sleeve, cheek or shoe covers the
// underlying seam. Ignore the soft contact shadow on the floor.
function trace(art){
  const {c,g}=art,w=c.width,h=c.height
  const image=g.getImageData(0,0,w,h),rgba=image.data
  const offsets=[-4,4,-4*w,4*w]
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=(y*w+x)*4
    if(rgba[i+3]<250||rgba[i]+rgba[i+1]*2+rgba[i+2]<425)continue
    if(offsets.some(off=>rgba[i+off+3]<120)){
      rgba[i]=Math.round(81+(rgba[i]-81)*.15)
      rgba[i+1]=Math.round(54+(rgba[i+1]-54)*.15)
      rgba[i+2]=Math.round(73+(rgba[i+2]-73)*.15)
    }
  }
  g.putImageData(image,0,0)
}
