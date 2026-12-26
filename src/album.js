import { Pen,canvas } from './pixel.js'
import { W,H,X,Y } from './room.js'
import { roomArt,makeLevel } from './levels.js'
import { progress,remaining,validate,fresh,surface } from './rules.js'
import { carton } from './boxes.js'
import { sprite } from './items.js'
import { companion } from './people.js'
import { settle,depthOf } from './support.js'
import { litter } from './mess.js'
import { chapters,storyLength } from './campaign.js'

export const modes={clean:'Clean up',unpack:'Unpack',mixed:'Unpack & clean',arrange:'Rearrange'}
const thumbs=new Map()
export function miniature(l,image,state,pet='Cat'){
  const p=new Pen(W,H,X,Y)
  const draws=[]
  roomArt(l,(order,draw)=>draws.push({order,draw}),image)
  if(l.cat&&pet)draws.push({order:36,draw:()=>place(companion(pet),...l.cat)})
  const place=(art,x,z,h=0)=>{
    const [u,v]=p.pt(x,z,h)
    p.blit(art.c,u-art.ox,v-art.oy)
  }
  for(const m of l.mess)if(!state.cleared[m.key])draws.push({order:52,draw:()=>place(litter(m.kind,m.seed),m.x,m.z,m.h)})
  l.boxes.forEach((b,i)=>{
    const left=remaining(l,state,i).length
    if(left)draws.push({order:depthOf(l,b.x,b.z,0,Math.min(b.size[0],b.size[1])*.5),draw:()=>place(carton(b,b.open||left<b.items.length),b.x,b.z)})
  })
  for(const it of l.items){
    const o=state.placed[it.key]
    if(!o||o.area==='storage'||surface(l,o).inside||surface(l,o).tag==='drawer')continue
    const h=surface(l,o).h
    draws.push({order:depthOf(l,o.x,o.z,h,4),draw:()=>place(sprite(it.id,o.turned),o.x,o.z,h)})
  }
  for(const c of draws.sort((a,b)=>a.order-b.order))c.draw(p)
  return p.c
}
export function card(l,image,state,pet='Cat'){
  const key=String(pet)+l.number+'-'+JSON.stringify(state)
  let thumb=thumbs.get(key)
  if(!thumb){
    if(thumbs.size>=16)thumbs.delete(thumbs.keys().next().value)
    thumb=miniature(l,image,state,pet)
    thumbs.set(key,thumb)
  }
  const c=canvas(W,H),ctx=c.getContext('2d')
  c.style.background='linear-gradient('+l.t.sky[0]+','+l.t.sky[1]+')'
  if(l.flip){ctx.translate(W,0);ctx.scale(-1,1)}
  ctx.drawImage(thumb,0,0)
  return c
}
export function showAlbum(g,start=g.index){
  const pageSize=6
  const endless=start>=storyLength
  const offset=endless?storyLength:0
  const pg=Math.floor((start-offset)/pageSize),first=pg*pageSize+offset
  const end=endless?first+pageSize:Math.min(storyLength,first+pageSize)
  const $=id=>document.getElementById(id)
  g.panel('<h2>Room album</h2><p>Pick any room. Each one remembers your arrangement.</p>'+
    '<div class="tabs"><button id="storyTab" class="label">Rooms</button><button id="today" class="label">Current room</button><button id="infinite" class="label">Endless</button></div>'+
    '<div id="grid"></div><div class="pages"><button id="prev" class="label" aria-label="Previous page">‹</button><span id="folio"></span><button id="more" class="label" aria-label="Next page">›</button></div>')
  $('panel').classList.add('wide')
  $('storyTab').onclick=()=>showAlbum(g,0)
  $('today').onclick=()=>showAlbum(g,g.index)
  $('infinite').onclick=()=>showAlbum(g,Math.max(storyLength,g.save.endless||0))
  $(endless?'infinite':'storyTab').classList.add('active')
  $('folio').textContent=endless?'Endless   '+(first-storyLength+1)+' – '+(first-storyLength+pageSize):'Rooms   '+(first+1)+' – '+Math.min(first+pageSize,storyLength)+'  of  '+storyLength
  $('prev').disabled=first===0
  $('prev').onclick=()=>showAlbum(g,endless&&first===storyLength?storyLength-1:Math.max(first-pageSize,0))
  $('more').onclick=()=>showAlbum(g,end)
  const grid=$('grid')
  let touch
  grid.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null}
  grid.ontouchend=e=>{
    if(!touch||e.touches.length)return
    const pt=e.changedTouches[0],dx=pt.clientX-touch.clientX,dy=pt.clientY-touch.clientY
    if(Math.abs(dx)>58&&Math.abs(dx)>Math.abs(dy)*2){
      if(e.cancelable)e.preventDefault()
      $(dx<0?'more':'prev').click()
    }
    touch=null
  }
  grid.ontouchcancel=()=>{touch=null}
  for(let i=first;i<end;i++){
    const l=makeLevel(i)
    const stored=g.save.rooms[i]
    const state=validate(l,stored)?settle(l,structuredClone(stored),!!g.pet):fresh(l,!!g.pet)
    const {amount,total}=progress(l,state)
    const b=document.createElement('button')
    b.className='postcard'+(g.index===i?' current':'')+(amount===total?' finished':'')
    b.style.setProperty('--filled',Math.round(amount*100/total)+'%')
    b.title=l.title+' · '+modes[l.mode]+' · '+amount+' / '+total
    b.innerHTML='<span class="folioNo">'+(i<storyLength?i+1:'∞ '+(i-storyLength+1))+'</span><strong>'+l.title+'</strong><span class="cardProgress"><span>'+(l.mode==='mixed'?'Unpack + tidy':modes[l.mode])+'</span><span>'+(amount===total?'✓':amount+' / '+total)+'</span></span>'
    b.onclick=()=>{$('panel').close();if(i!==g.index)g.load(i);else g.menu(false)}
    $('grid').append(b)
    const canvas=document.createElement('canvas')
    canvas.width=W;canvas.height=H
    b.prepend(canvas)
    requestAnimationFrame(()=>{
      if(b.isConnected)canvas.replaceWith(card(l,g.image,state,g.pet))
    })
  }
}
