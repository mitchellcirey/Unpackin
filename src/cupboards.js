import {Pen,trim,ink,walnut,oak,milk,birch,cream,honey,pine} from './pixel.js'
import {X,Y} from './room.js'
import {sprite,itemFor} from './items.js'
import {collisionSpaces} from './support.js'

const $=id=>document.getElementById(id)

// Each row is a physical surface inside the matching bank of doors.
// Back wall runs along x. Flip exchanges x and z for the left wall.
export function interiors(plan){
  const out=[]
  for(const [label,x,z,w,d,h,flip=false,count=2,style='trim'] of plan.cabinets||[]){
    const key='cup'+out.length
    const unit={key,label,x,z,w,d,h,flip,count,style,rows:[]}
    for(let i=0;i<count;i++){
      const floor=7+Math.floor((h-12)*i/count)
      const row={key:key+'s'+i,tag:'cupboard',inside:key,h:floor,layer:36,flip,index:i}
      const a=x+2,b=z+2,length=w-4,depth=d-4
      Object.assign(row,flip?{x:b,z:a,w:depth,d:length}:{x:a,z:b,w:length,d:depth})
      unit.rows.unshift(row)
      plan.areas.push(row)
    }
    out.push(unit)
  }
  const drawers=plan.areas.filter(a=>a.tag==='drawer')
  if(drawers.length)out.push({key:'chest',label:'Dresser',rows:drawers})
  return out
}
export function unitAt(l,u,v,pad=0){
  for(const unit of l.units){
    if(unit.key==='chest')continue
    const front=unit.z+unit.d,axis=front+(unit.flip?-1:1)*(u-X)
    const height=Y+(front+axis)/2-v
    if(axis>=unit.x-pad&&axis<=unit.x+unit.w+pad&&height>=6-pad&&height<=unit.h-4+pad)return unit
  }
  return null
}

export function openArt(l){
  const list={}
  for(const unit of l.units){
    if(unit.key==='chest')continue
    const p=new Pen(500,406,X,Y)
    const paint=()=>{
      const {x,w,z,d,h,rows,style}=unit,a=z+d
      const Q=style==='fridge'?milk:style==='walnut'?walnut:style==='birch'?birch:l.t[style]||pine
      p.front(x+1,a,6,w-2,h-10,walnut[3],ink)
      p.front(x+3,a,8,w-6,h-15,style==='fridge'?'#a5cbe1':walnut[1])
      for(let j=4;j<w-4;j+=7)p.edge([x+j,a,9],[x+j,a,h-7],style==='fridge'?'#87acbe':walnut[2])
      for(const row of rows){
        p.front(x+2,a,row.h,w-4,4,birch[1],ink)
        p.edge([x+3,a,row.h+3],[x+w-3,a,row.h+3],cream)
      }
      for(let s of [-1,1]){
        const b=x+(s>0?w-1:1),k=b+s*7
        p.face([[b,a,6],[k,a+4,6],[k,a+4,h-5],[b,a,h-5]],Q[1],ink)
        p.edge([k,a+4,8],[k,a+4,h-6],Q[0])
        p.oval(...p.pt(k,a+4,h-14),2,2,honey[1],ink)
      }
    }
    if(unit.flip)p.mirror(paint);else paint()
    list[unit.key]=trim(p)
  }
  return list
}

// Small front-facing inventory views stay within the frame, even for a tall vase.
const minis=new Map()
export function cabinetItem(l,row,it,o){
  const unit=l.units.find(c=>c.key===row.inside)
  const span=Math.max(9,Math.floor((unit.h-12)/unit.count)-2)
  const key=[it.id,o.turned,span].join()
  if(!minis.has(key)){
    const art=sprite(it.id,o.turned)
    const p=new Pen(25,span+2,12,span+1)
    const scale=Math.min(1,19/art.c.width,span/art.c.height)
    p.blit(art.c,-art.c.width*scale/2,-art.c.height*scale,scale)
    minis.set(key,trim(p))
  }
  const a=unit.z+unit.d
  return [minis.get(key),36.5,row.flip?a:o.x,row.flip?o.z:a,row.h+3]
}
function closeDoor(g){
  g.state.cupboard=null;g.state.drawer=-1
  if(g.held)g.recalculate()
  g.sound.play('fold',1.1,.65)
  g.update()
}
export function closeUnit(g){
  if(g.state.cupboard==null&&g.state.drawer<0)return false
  closeDoor(g)
  return true
}
function tile(art){
  const p=new Pen(48,42,24,37)
  const s=Math.min(1,46/art.c.width,39/art.c.height)
  p.blit(art.c,-art.c.width*s/2,-art.c.height*s+3,s)
  return p.c
}

export function showUnit(g,unit){
  const {level:l,state:s}=g
  unit??=l.units.find(c=>c.key===s.cupboard)||l.units[0]
  if(!unit)return
  const drawers=unit.key==='chest'
  if(drawers){s.cupboard=null;if(s.drawer<0)s.drawer=0}
  else {s.drawer=-1;s.cupboard=unit.key}
  if(g.held){g.recalculate();g.aim=null}
  g.sound.play('fold',.86,.6);g.update()
  g.panel('<h2>'+unit.label+'</h2><div class="cupTabs" id="cupTabs"></div><div id="cupAction"></div><div id="cupRows"></div><div class="actions"><button class="label" id="shutDoor">Close '+(drawers?'drawer':'doors')+'</button><button class="label" id="viewRoom">Leave open</button></div>')
  const tabs=$('cupTabs')
  if(l.units.length>1)for(const c of l.units){
    const b=document.createElement('button')
    b.className='label'+(c===unit?' active':'')
    b.textContent=c.label;b.setAttribute('aria-pressed',String(c===unit))
    b.onclick=()=>showUnit(g,c)
    tabs.append(b)
  }
  const action=$('cupAction')
  if(g.held){
    const {item,turned}=g.held
    action.append(tile(sprite(item.id,turned)),itemFor(item.id).name)
    const rotate=document.createElement('button')
    rotate.textContent='Turn';rotate.className='label'
    rotate.onclick=()=>{g.turn();showUnit(g,unit)}
    action.append(rotate)
  }else{
    const pick=document.createElement('button')
    pick.className='label';pick.id='chooseInside';pick.textContent='Choose a belonging'
    pick.onclick=()=>g.storage(unit)
    action.append(pick)
  }
  let available=0
  for(const area of unit.rows){
    const strip=document.createElement('div')
    strip.className='cupShelf'
    const entities=l.items.filter(it=>s.placed[it.key]?.area===area.key&&it!==g.held?.item)
    const order=o=>area.flip?o.z:o.x
    const slots=entities.map(it=>({it,pos:order(s.placed[it.key])}))
    const preview={...s,drawer:drawers?area.index:-1}
    // Offer only physically free positions. Add virtual occupants between
    // queries so the different buttons represent different places.
    if(g.held){
      const {item,turned}=g.held
      const opt=collisionSpaces(l,preview,item,turned,!!g.pet).find(o=>o.area===area)
      if(opt){
        const width=area.flip?area.d:area.w
        const n=Math.max(1,Math.min(5,Math.floor(width/(area.flip?opt.d:opt.w))))
        const test=(a,b)=>{
          const x=area.x+area.w*(area.flip?b:a),z=area.z+area.d*(area.flip?a:b)
          const {point}=opt.nearest(x,z,Math.max(area.w,area.d))
          if(!point||slots.some(r=>!r.it&&Math.abs(r.pos-order(point))<(area.flip?opt.d:opt.w)*.85))return
          slots.push({point,pos:order(point)})
          available++
        }
        for(let i=0;i<n;i++)test((i+.5)/n,.5)
      }
    }
    const label=document.createElement('span')
    label.textContent=drawers?'Drawer '+(area.index+1):area.index===0?'Bottom':area.index===unit.rows.length-1?'Top':'Middle'
    label.className='shelfName'
    strip.append(label)
    slots.sort((a,b)=>(a.pos-b.pos)*(area.flip?-1:1))
    for(const {it,point} of slots){
      const b=document.createElement('button')
      b.type='button'
      if(it){
        const name=itemFor(it.id).name
        b.title=name;b.setAttribute('aria-label','Take '+name)
        b.append(tile(sprite(it.id,s.placed[it.key].turned)))
        b.disabled=!!g.held
        b.onclick=()=>{
          if(drawers)s.drawer=area.index
          $('panel').close();g.take(it)
        }
      }else{
        b.className='placeInside'
        b.textContent='+'
        b.setAttribute('aria-label','Place on '+label.textContent.toLowerCase())
        b.onclick=()=>{
          if(drawers)s.drawer=area.index
          g.recalculate()
          if(g.drop(point))$('panel').close()
        }
      }
      strip.append(b)
    }
    if(slots.length===0)strip.append(g.held?'No space':'Empty')
    $('cupRows').append(strip)
  }
  const instruction=document.createElement('p')
  instruction.textContent=g.held?(available?'Tap + to put it away.':'Try turning it or picking another shelf.'):'Tap any item to take it out.'
  $('cupRows').after(instruction)
  $('viewRoom').onclick=()=>$('panel').close()
  $('shutDoor').onclick=()=>{closeDoor(g);$('panel').close()}
}
