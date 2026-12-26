import {settle} from './support.js'
import {A,B,T,X,Y} from './room.js'

export const names={cupboard:'cupboard',nightstand:'nightstand',shelf:'shelf',dresser:'dresser',desk:'desk',bed:'bed',drawer:'drawer',chair:'chair',table:'table',counter:'counter',sill:'windowsill',hob:'stove',sofa:'sofa',bench:'bench',floor:'floor',wall:'wall',storage:'storage',sink:'sink',rack:'rack',tub:'tub',worktop:'worktop',piano:'piano',mat:'mat'}


export function fresh(level,pet=true){
  const placed={}
  for(const it of level.items)if(it.start)placed[it.key]={...it.start}
  return settle(level,{placed,tidied:{},cleared:{},cupboard:null,drawer:-1,turns:0},pet)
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
export function surface(level,o){
  return level.byKey[o.area]||{h:0,tag:'storage',key:'storage'}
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

