import { random } from './pixel.js'
import { bedroom } from './bedroom.js'
import { kitchen } from './kitchen.js'
import { itemFor } from './items.js'
import { themes } from './room.js'

// Each room supplies its own boxes, surfaces, and floor plan. The visit selects
// the time of day, belongings, cleanup tasks, and starting arrangement.
export const rooms=[bedroom,kitchen]
const titles=[
  ['Seaside Bedroom','Moving Day','First night here. The surf sounds just like the shell I used to hold to my ear.'],
  ['Lemon Kitchen','A Gift of Lemons','My neighbor downstairs left a sack of lemons by my door. I took her half a pie and brought home a job.'],
]
const cleanNames=[
  ['Paw Prints','Marmalade discovered the flowerpots and walked straight across my quilt.'],
  ['Sunday Crumbs','The first batch of biscuits came out a little dark. The gulls ate them anyway.'],
]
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
export const storyLength=6
export function makeLevel(index){
  const n=rooms.length,cycle=Math.floor(index/n),idx=index%n
  const seed=(208+index*13837)>>>0,r=random(seed)
  const plan=rooms[idx](),t=themes[(idx+cycle)%themes.length]
  const mode=cycle===0?'unpack':cycle%3===1?'clean':cycle%3===2?'mixed':'unpack'
  const [first,subtitle,note]=titles[idx]||[plan.title,plan.title,plan.story]
  const [cleanupTitle,cleanupNote]=cleanNames[idx]||['A little tidying','Time to let some fresh air in.']
  const clean=mode==='clean'
  const title=clean?cleanupTitle:first
  const story=clean?cleanupNote:note
  const dirt=(tasks[idx]||'leaf dust scrap coffee paw bits').split(' ')
  const spots=coords[idx]||coords[0]
  const all=plan.boxes.flatMap(b=>b.items)
  const boxes=clean?[]:plan.boxes
  const mess=mode==='unpack'?[]:spots.slice(0,clean?10:5).map(([x,z,h=0],i)=>({key:'m'+i,x,z,h,kind:dirt[i%dirt.length],seed:i+seed}))
  const items=boxes.flatMap((b,i)=>b.items.map((id,k)=>({key:i+'-'+k,id,box:i,k})))
  if(clean)shuffled(all,r).slice(0,6).forEach((id,i)=>{
    const [x,z,h=0]=spots[10+i]
    items.push({id,key:'loose'+i,box:-1,decoration:true,start:{x,z,h,turned:r()<.5,area:'floor'}})
  })
  return {...plan,idx,mode,cycle,boxes,items,mess,title,subtitle,story,t,seed,number:index+1,view:index%4,
    byKey:Object.fromEntries(plan.areas.map(a=>[a.key,a]))}
}
