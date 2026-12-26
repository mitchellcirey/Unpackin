import { random } from './pixel.js'
import { bedroom } from './bedroom.js'
import { kitchen } from './kitchen.js'
import { lounge } from './lounge.js'
import { bath } from './bath.js'
import { studio,greenhouse } from './creative.js'
import { music,library } from './hobby.js'
import { sewing,laundry } from './clothes.js'
import { cafe } from './bakery.js'
import { arcade } from './arcade.js'
import { terrace,cabin } from './coast.js'
import { toys } from './toys.js'
import { interiors } from './cupboards.js'
import { pages } from './stories.js'
import { floor,floorBlocks,inside,bounds } from './support.js'
import { itemFor } from './items.js'
import { themes } from './room.js'

// Each room supplies its own boxes, surfaces, and floor plan. The visit selects
// the time of day, belongings, cleanup tasks, and starting arrangement.
export const rooms=[bedroom,kitchen,lounge,bath,studio,greenhouse,music,library,sewing,laundry,cafe,arcade,terrace,cabin,toys]
const tasks=[
  'paw soil scrap dust yarn leaf dust paw',
  'flour bits water wrapper scrap coffee bits flour'
]
const coords=[
  [[140,100],[163,144],[215,103],[126,173],[96,89],[208,180],[169,76],[73,167,31],[59,21,48],[186,17,44],[53,123],[222,139],[176,119],[118,66],[166,178],[145,146]],
  [[66,94],[103,74],[134,63],[82,154,36],[141,148],[165,26,45],[204,125],[118,108],[182,178],[204,78],[46,149,36],[219,160],[145,99],[157,188],[138,19,45],[109,182]]
]
export function shuffled(arr,r){
  const out=arr.slice()
  for(let i=out.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
  return out
}
export const chapters=rooms
export const storyLength=rooms.length*4
// Keep visits attached to their original floor plan when new rooms join the album.
export function upgrade(save){
  const width=save.albumWidth||2
  if(width!==rooms.length){
    const position=k=>Math.floor(k/width)*rooms.length+k%width
    const move=rows=>Object.fromEntries(Object.entries(rows||{}).map(([k,value])=>[position(Number(k)),value]))
    save.rooms=move(save.rooms)
    if(save.stats)save.stats.rooms=move(save.stats.rooms)
    if(save.index)save.index=position(save.index)
    if(save.endless)save.endless=position(save.endless)
  }
  save.albumWidth=rooms.length
  return save
}
function scatter(l,points,count,avoid,rand){
  const clutter=[]
  const solids=floorBlocks(l,{placed:{},drawer:-1})
  const obstacles=avoid.map(([x,z])=>bounds(x,z,14,13))
  if(l.cat)obstacles.push(bounds(l.cat[0],l.cat[1],28,19))
  for(let i=0;i<300&&clutter.length<count;i++){
    let [x,z,h=0]=points[i]||[55+Math.floor(rand()*166),43+Math.floor(rand()*152)]
    if(h){
      const match=l.areas.find(a=>!a.inside&&a.tag!=='drawer'&&Math.abs(a.h-h)<2&&inside(x,z,[a.x,a.z,a.w,a.d])&&!a.block?.some(b=>inside(x,z,b,5)))
      if(!match)continue
      h=match.h
    }else if(solids.some(b=>inside(x,z,b,7)))continue
    if(obstacles.some(b=>inside(x,z,b,6)))continue
    const u=x-z,v=(x+z)/2-h
    // Cartons can hide the floor behind them at this camera angle. Keep
    // cleanup marks tappable even before the first box has been unpacked.
    if(l.boxes.some(b=>{
      const [w,d,tall]=b.size,dx=Math.abs(u-b.x+b.z),dy=v-(b.x+b.z)/2
      return dx<(w+d)/2+7&&dy<(w+d)/4+3&&dy> -tall-(w+d)/4-(b.open?14:3)
    }))continue
    if(clutter.some(q=>Math.abs(q.u-u)<29&&Math.abs(q.v-v)<17))continue
    clutter.push({x,z,h,u,v})
  }
  return clutter
}
export function makeLevel(index){
  const n=rooms.length,cycle=Math.floor(index/n),idx=index%n
  const seed=(208+(cycle*19+idx)*13837)>>>0,r=random(seed)
  const plan=rooms[idx](),t=themes[(idx+cycle)%themes.length],units=interiors(plan)
  const [order,entry,cName,cNote,mName,mNote,rName,rNote,bonus]=pages[idx]
  const endless=index>=storyLength
  const [mode,title,story]={
    u:['unpack',plan.title,entry],c:['clean',cName,cNote],
    m:['mixed',mName,mNote],r:['arrange',rName,rNote]
  }[order[endless?Math.floor(r()*4):cycle]]
  const clean=mode==='clean',arrange=mode==='arrange'
  const dirt=(plan.dirt||tasks[idx]||'leaf dust scrap coffee paw bits').split(' ')
  const layout=plan.dots||coords[idx]||coords[0]
  const spots=endless?shuffled(layout,r):layout
  const all=plan.boxes.flatMap(b=>b.items),extra=bonus.split(' ')
  let boxes=clean||arrange?[]:plan.boxes
  if(endless||mode==='mixed'&&idx>3){
    const collection=shuffled([...new Set([...extra,...all])],r)
    boxes=boxes.map((b,i)=>({...b,items:collection.slice(i*5,(i+1)*5)}))
  }
  const items=boxes.flatMap((b,i)=>b.items.map((id,k)=>({key:i+'-'+k,id,box:i,k})))
  const loose=arrange?shuffled(extra,r):clean?shuffled(all,r).slice(0,6):[]
  const avoid=[]
  loose.forEach((id,i)=>{
    const [x,z,h=0]=spots[arrange?i:10+i]
    avoid.push([x,z])
    items.push({id,key:'loose'+i,box:-1,decoration:clean,start:{x,z,h,turned:r()<.5,area:'floor'}})
  })
  const level={...plan,units,idx,mode,cycle,boxes,items,title,story,t,seed,flip:cycle>0&&(cycle%3===1||endless&&r()<.5),number:index+1,view:(idx+cycle)%4,
    byKey:Object.fromEntries([...plan.areas,floor].map(a=>[a.key,a]))}
  const count=clean?10:mode==='mixed'?5:0
  level.mess=scatter(level,spots,count,avoid,r).map(({x,z,h},i)=>({key:'m'+i,x,z,h,kind:dirt[i%dirt.length],seed:i+seed}))
  return level
}
