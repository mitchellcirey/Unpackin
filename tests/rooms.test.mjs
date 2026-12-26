import test from 'node:test'
import assert from 'node:assert/strict'
import {makeLevel,storyLength,rooms,upgrade} from '../src/campaign.js'
import {fresh,finished,validate} from '../src/rules.js'
import {settle,collisionSpaces,bestSpot,inside,hitPoint} from '../src/support.js'
import {itemFor} from '../src/items.js'
import {route} from '../src/walker.js'

test('each visit and a long stretch of Endless have complete, deterministic plans',()=>{
  const titles=new Set()
  for(let i=0;i<storyLength+300;i++){
    const l=makeLevel(i)
    const contents=l.items.map(i=>i.id)
    assert.deepEqual(contents,makeLevel(i).items.map(i=>i.id))
    assert.equal(l.mess.length,l.mode==='clean'?10:l.mode==='mixed'?5:0,l.title)
    assert.equal(l.items.filter(it=>it.start&&!it.decoration).length,l.mode==='arrange'?10:0)
    assert.equal(l.areas.length+1,Object.keys(l.byKey).length)
    assert.ok(l.story.length>10)
    if(i<storyLength){assert.ok(!titles.has(l.title),l.title);titles.add(l.title)}
    for(const it of l.items)assert.ok(itemFor(it.id),it.id)
  }
  assert.equal(titles.size,storyLength)
})
test('every album visit can be completed and every placement survives reloading',()=>{
  for(let i=0;i<storyLength;i++){
    const l=makeLevel(i),s=fresh(l)
    assert.ok(validate(l,s),l.title)
    assert.equal(finished(l,s),false)
    for(const item of l.items){
      if(item.decoration)continue
      const o=bestSpot(l,s,item)
      assert.ok(o,l.title+' '+item.id)
      const opt=collisionSpaces(l,s,item,o.turned).find(p=>p.area.key===o.area)
      assert.ok(opt.free(o.x,o.z))
      assert.ok(Number.isInteger(l.byKey[o.area].h))
      s.placed[item.key]=o
      s.tidied[item.key]=true
    }
    for(const m of l.mess)s.cleared[m.key]=true
    assert.ok(finished(l,s),l.title)
    assert.ok(validate(l,s),l.title)
    const copy=JSON.parse(JSON.stringify(settle(l,structuredClone(s))))
    assert.deepEqual(copy,JSON.parse(JSON.stringify(s)),l.title)
  }
})
test('closed cupboard contents retain their spot and cannot be dropped through the doors',()=>{
  const l=makeLevel(1),s=fresh(l),it=l.items[0]
  assert.ok(collisionSpaces(l,s,it).every(o=>!o.area.inside))
  s.cupboard='cup0'
  const q=collisionSpaces(l,s,it).find(o=>o.area.inside===s.cupboard)
  const a=q.area
  const point=q.nearest(a.x+a.w/2,a.z+a.d/2).point
  assert.ok(point)
  s.placed[it.key]=point;s.cupboard=null
  assert.equal(settle(l,s).placed[it.key].area,a.key)
})
test('no floating saves or overlapping objects, even with a legacy wall save',()=>{
  const l=makeLevel(0),s=fresh(l)
  s.placed['0-0']={x:30,z:0,area:'wall',turned:false,h:97}
  s.placed['0-1']={...s.placed['0-0']}
  settle(l,s)
  for(const [key,o] of Object.entries(s.placed)){
    assert.ok(l.byKey[o.area]);assert.equal(o.h,undefined)
    assert.ok(collisionSpaces(l,s,l.items.find(i=>i.key===key)).find(q=>q.area.key===o.area).free(o.x,o.z))
  }
  const fake={surfaces:()=>[],position:()=>[21,-70]}
  assert.equal(hitPoint(fake,collisionSpaces(l,s,l.items[2]),220,75),null)
})
test('when a box is gone, its floor space remains usable after a save',()=>{
  const l=makeLevel(0),s=fresh(l)
  for(const it of l.items.filter(i=>i.box===0))s.placed[it.key]={area:'storage',turned:false}
  const o={x:136,z:117,area:'floor',turned:false}
  s.placed['0-0']=o
  assert.equal(settle(l,s).placed['0-0'].area,'floor')
  assert.equal(s.placed['0-0'].x,o.x)
  assert.equal(s.placed['0-0'].z,o.z)
})
test('navigation goes around counters and cartons',()=>{
  const blocks=[[72,60,45,93],[132,100,32,61]],start=[40,97]
  const path=route(start,[204,105],blocks)
  assert.ok(path.length>1)
  let last=start
  for(const next of path){
    for(let i=0;i<=20;i++){
      const [x,z]=last.map((a,j)=>a+(next[j]-a)*i/20)
      for(const b of blocks)assert.equal(inside(x,z,b,4),false)
    }
    last=next
  }
  assert.ok(Math.hypot(last[0]-204,last[1]-105)<14)
})
test('album expansion keeps room saves, awards and the selected room together',()=>{
  const old={index:3,rooms:{3:{marker:7}},stats:{rooms:{3:{complete:true}}}}
  const updated=upgrade(old)
  assert.equal(updated.index,rooms.length+1)
  assert.ok(updated.stats.rooms[updated.index].complete)
  assert.equal(updated.rooms[updated.index].marker,7)
  assert.deepEqual(upgrade(structuredClone(updated)),updated)
})

test('only the last packed item may use the space beneath its own carton',()=>{
  const l=makeLevel(0),s=fresh(l),first=l.boxes[0]
  const items=l.items.filter(it=>it.box===0)
  const option=()=>collisionSpaces(l,s,items.at(-1)).find(q=>q.area.key==='floor')
  assert.equal(option().free(first.x,first.z),false)
  for(const item of items.slice(0,-1))s.placed[item.key]={area:'storage',turned:false}
  assert.equal(option().free(first.x,first.z),true)
  const other=l.boxes[1]
  assert.equal(option().free(other.x,other.z),false)
})
