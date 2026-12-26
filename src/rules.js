import {itemFor} from './items.js'
import {A,B,T,X,Y} from './room.js'

export const names={nightstand:'nightstand',shelf:'shelf',dresser:'dresser',desk:'desk',bed:'bed',drawer:'drawer',chair:'chair',table:'table',counter:'counter',sill:'windowsill',hob:'stove',sofa:'sofa',bench:'bench',floor:'floor',wall:'wall',storage:'storage',sink:'sink',rack:'rack',tub:'tub',worktop:'worktop',piano:'piano',mat:'mat'}
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))

export function fresh(level){
  const placed={}
  for(const it of level.items)if(it.start)placed[it.key]={...it.start}
  return {placed,tidied:{},cleared:{},drawer:-1,turns:0}
}
export function remaining(level,state,box){
  return level.items.filter(i=>i.box===box&&!state.placed[i.key])
}
export function progress(level,state){
  let total=level.mess.length,amount=level.mess.filter(d=>state.cleared[d.key]).length
  for(const it of level.items){
    if(it.decoration)continue
    total++
    if(it.start?state.tidied[it.key]:state.placed[it.key])amount++
  }
  return {amount,total}
}
export function finished(level,state){
  const {amount,total}=progress(level,state)
  return amount===total
}
export function targetAt(stage,level,state,u,v,turned){
  // No ownership rules or collision rejection. The ray only chooses depth.
  const q=clamp(Math.round(u-X),-B,A),r=Math.round(v-Y)
  const back=Math.abs(q)*.5,front=Math.min(A-q/2,B+q/2)
  if(u<X-B-16||u>X+A+16||r>front+18||r<back-T-12)return null
  const hit=stage.surfaces(u,v).find(a=>a.tag!=='drawer'||a.index===state.drawer)
  if(hit){
    const [x,z]=stage.position(u,v,hit.h)
    return {area:hit.key,x:Math.round(2*x)/2,z:Math.round(2*z)/2,turned}
  }
  const y=clamp(r,back,front)
  return {area:r<back?'wall':'floor',x:y+q/2,z:y-q/2,h:clamp(back-r,0,T-5),turned}
}
export function surface(level,o){
  return level.byKey[o.area]||{h:o.h||0,tag:o.area,key:o.area}
}
export function validate(level,state){
  if(!state||typeof state!=='object'||!state.placed||!state.tidied||!state.cleared||!Number.isInteger(state.drawer)||state.drawer< -1||state.drawer>2||(!level.chest&&state.drawer>=0))return false
  if(!Number.isSafeInteger(state.turns)||state.turns<0)return false
  const keys=new Set(level.items.map(i=>i.key))
  if(Object.keys(state.placed).some(k=>!keys.has(k)))return false
  return level.items.every(item=>{
    const o=state.placed[item.key]
    if(!o)return !item.start && !(item.key in state.placed)
    if(o.area==='storage')return true
    const a=Object.hasOwn(level.byKey,o.area)||o.area==='floor'||o.area==='wall'
    return a&&typeof o.turned==='boolean'&&Number.isFinite(o.x)&&Number.isFinite(o.z)&&o.x>=-2&&o.x<=A+2&&o.z>=-2&&o.z<=B+2&&(o.h===undefined||Number.isFinite(o.h)&&o.h>=0&&o.h<=T)
  })
}
// Suggestions are optional. They try not to obscure other belongings.
export function spots(level,state,item,turned=false){
  const def=itemFor(item.id),w=turned?def.d:def.w,d=turned?def.w:def.d
  const areas=level.areas.filter(a=>def.tags.includes(a.tag)&&a.w>=w&&a.d>=d)
  const near=(x,z,xx,zz,ww,dd)=>Math.abs(x-xx)<(w+ww)/2&&Math.abs(z-zz)<(d+dd)/2
  return areas.map(a=>{
    const obstacles=(a.block||[]).map(([x,z,w,d])=>[x+w/2,z+d/2,w,d])
    for(const [key,o] of Object.entries(state.placed)){
      if(o.area!==a.key||key===item.key)continue
      const other=itemFor(level.items.find(i=>i.key===key).id)
      obstacles.push([o.x,o.z,o.turned?other.d:other.w,o.turned?other.w:other.d])
    }
    const minX=a.x+w/2,maxX=a.x+a.w-w/2,minZ=a.z+d/2,maxZ=a.z+a.d-d/2
    const candidates=[]
    for(let z=minZ;z<=maxZ;z++)for(let x=minX;x<=maxX;x++){
      if(!obstacles.some(b=>near(x,z,...b)))candidates.push({x,z,area:a.key,turned})
    }
    const nearest=(x,z)=>{
      let point=null,distance=Infinity
      for(const o of candidates){
        const dx=o.x-x,dz=o.z-z,m=(dx-dz)**2+.25*(dx+dz)**2
        if(m<distance){distance=m;point=o}
      }
      return {point,distance:Math.sqrt(distance)}
    }
    return {area:a,nearest,candidates,w,d}
  })
}
export function chooseDrawer(level,state,item,options){
  const a=options.filter(s=>s.area.tag==='drawer'&&s.candidates.length)
  const order=itemFor(item.id).tags.length===1?[0,1,2]:[2,1,0]
  const preference=[state.drawer,...order]
  return a.sort((x,y)=>preference.indexOf(x.area.index)-preference.indexOf(y.area.index))[0]||null
}
