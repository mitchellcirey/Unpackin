import { A,B } from './room.js'
import { itemFor } from './items.js'
export const floor={x:2,z:2,w:A-4,d:B-4,h:0,tag:'floor',key:'floor',layer:1}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export const bounds=(x,z,w,d)=>[x-w/2,z-d/2,w,d]
export const inside=(x,z,b,pad=0)=>x>b[0]-pad&&x<b[0]+b[2]+pad&&z>b[1]-pad&&z<b[1]+b[3]+pad
export function floorBlocks(l,s,skipBox=-1){
  const blocks=l.solids.slice()
  for(let i=0;i<l.boxes.length;i++){
    const {x,z,size}=l.boxes[i]
    if(i!==skipBox&&l.items.some(q=>q.box===i&&!s.placed[q.key]))blocks.push(bounds(x,z,size[0]+2,size[1]+2))
  }
  if(l.chest&&s.drawer>=0)blocks.push([l.chest.x,l.chest.z,l.chest.w,31])
  return blocks
}
// A line from a point towards the camera adds the same distance to x, z
// and height. Sort a sprite under any furniture crossing its line of sight.
export function depthOf(level,x,z,height=0,reach=0){
  const offset=(x+z)/600
  let layer=60+(x+z)*.025
  for(const [u,v,w,d,h,order] of level.solids){
    if(!order||h<=height)continue
    const inFront=Math.max(0,u-x,v-z)
    if(inFront===0)continue
    if(inFront<Math.min(u+w-x+reach,v+d-z+reach,h-height+reach))
      layer=Math.min(layer,order-1+offset)
  }
  return layer
}
export function footprint(item,turned){
  const it=itemFor(item.id)
  return turned?[it.d,it.w]:[it.w,it.d]
}
export function base(l,o){
  if(!o||o.area==='storage')return null
  return l.byKey[o.area]||null
}
export function collisionSpaces(l,s,item,turned=false,pet=true){
  const [w,d]=footprint(item,turned)
  // The final item can land directly on the spot its carton frees up.
  const last=item.box>=0&&!l.items.some(other=>other.box===item.box&&other.key!==item.key&&!s.placed[other.key])
  const blocks=floorBlocks(l,s,last?item.box:-1)
  const occupied=[]
  for(const other of l.items){
    if(other.key===item.key)continue
    const o=s.placed[other.key],a=base(l,o)
    if(a)occupied.push({h:a.h,box:bounds(o.x,o.z,...footprint(other,o.turned))})
  }
  if(l.cat&&pet)occupied.push({h:l.cat[2],box:bounds(l.cat[0],l.cat[1],19,13)})
  const areas=[...l.areas,floor].filter(a=>a.w>=w&&a.d>=d&&(!a.inside||s.cupboard===a.inside)&&(a.tag!=='drawer'||s.drawer===a.index))
  return areas.map(area=>{
    const obstacles=(area.h===0?blocks:[]).concat(area.block||[],occupied.filter(b=>Math.abs(b.h-area.h)<4).map(b=>b.box))
    const x1=area.x+w/2,x2=area.x+area.w-w/2,z1=area.z+d/2,z2=area.z+area.d-d/2
    const free=(x,z)=>x>=x1&&z>=z1&&x<=x2&&z<=z2&&!obstacles.some(b=>x+w/2>b[0]&&x-w/2<b[0]+b[2]&&z+d/2>b[1]&&z-d/2<b[1]+b[3])
    const nearest=(x,z,radius=18)=>{
      // Orthographic distance in screen pixels. Check a rounded point first,
      // then actual edges, so a small shelf still has a precise drop target.
      const cx=clamp(Math.round(x*2)/2,x1,x2),cz=clamp(Math.round(z*2)/2,z1,z2)
      let best=null,dist=radius*radius
      const check=(u,v)=>{
        const m=(x-u-z+v)**2+.25*(x-u+z-v)**2
        if(m>dist||!free(u,v))return
        best={x:u,z:v,turned,area:area.key};dist=m
      }
      check(cx,cz)
      if(!best||dist>1){
        const left=Math.max(x1,x-radius*1.2),right=Math.min(x2,x+radius*1.2),back=Math.max(z1,z-radius*1.2),front=Math.min(z2,z+radius*1.2)
        const step=radius>40?3:1
        for(let u=left;u<=right;u+=step)for(let v=back;v<=front;v+=step)check(u,v)
      }
      return {point:best,distance:Math.sqrt(dist)}
    }
    return {area,free,nearest,w,d}
  })
}
export function hitPoint(stage,options,u,v){
  let selected=null,score=Infinity
  const hits=stage.surfaces(u,v)
  for(const opt of options){
    if(opt.area.inside)continue
    const f=opt.area,exact=hits.includes(f)
    const [x,z]=stage.position(Math.round(u),Math.round(v),f.h)
    if(!exact&&(x<f.x-16||x>f.x+f.w+16||z<f.z-16||z>f.z+f.d+16))continue
    const {point,distance}=opt.nearest(x,z,exact?18:f.h===0?10:11)
    const rank=distance-(exact?12:0)-(f.tag==='drawer'&&exact?6:0)
    if(point&&rank<score){selected=point;score=rank}
  }
  return selected
}
export function bestSpot(l,s,item,turned=false,pet=true,preferred){
  const def=itemFor(item.id)
  const order=a=>preferred?Math.abs(preferred.h-a.h)+Math.hypot(preferred.x-clamp(preferred.x,a.x,a.x+a.w),preferred.z-clamp(preferred.z,a.z,a.z+a.d)):def.tags.includes(a.tag)?def.tags.indexOf(a.tag):a.h===0?22:20
  const options=collisionSpaces(l,s,item,turned,pet).filter(q=>!q.area.inside||q.area.inside===preferred?.inside).sort((a,b)=>order(a.area)-order(b.area))
  for(const opt of options){
    const a=opt.area
    const {point}=opt.nearest(preferred?.x??a.x+a.w/2,preferred?.z??a.z+a.d/2,preferred||a===floor?320:Math.max(a.w,a.d))
    if(point)return point
  }
  return null
}
// Reconcile earlier saves and loose starting items with the current physical room.
export function settle(l,s,pet=true){
  const all=s.placed,drawer=s.drawer,cupboard=s.cupboard
  // Preserve the packed/unpacked status of every box during reconstruction.
  // An item on the old footprint of an empty carton must stay where it was.
  s.placed=Object.fromEntries(Object.keys(all).map(k=>[k,{area:'storage'}]))
  for(const item of l.items){
    const o=all[item.key]
    if(!o)continue
    if(o.area==='storage'){s.placed[item.key]=o;continue}
    const a=o.h>0&&o.area==='floor'?null:base(l,o)
    s.cupboard=a?.inside||null
    s.drawer=a?.tag==='drawer'?a.index:-1
    const opt=collisionSpaces(l,s,item,o.turned,pet).find(v=>v.area.key===o.area)
    if(a&&opt?.free(o.x,o.z))s.placed[item.key]={x:o.x,z:o.z,turned:o.turned,area:a.key,order:o.order}
    else s.placed[item.key]=bestSpot(l,s,item,o.turned,pet,{x:o.x,z:o.z,h:a?.h??o.h??0,inside:a?.inside})||{area:'storage',turned:o.turned}
  }
  s.drawer=drawer
  s.cupboard=l.units.some(u=>u.key===cupboard)?cupboard:null
  return s
}
