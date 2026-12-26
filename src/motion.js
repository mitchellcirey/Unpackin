import { Pen, trim, ink, cream, pine, white, honey,random,blush } from './pixel.js'
import { W,H,X,Y } from './room.js'
import { pullout } from './furniture.js'
import { litter,scrubFx } from './mess.js'
import { girl, companion } from './people.js'
import { openArt,cabinetItem } from './cupboards.js'
import { carton } from './boxes.js'
import { sprite } from './items.js'
import { remaining,finished,surface } from './rules.js'
const shapes=['#fff1a0','#79ffe6','#ffae97','#fffde4']
export function outline(p,q,x,y,c=white){
  if(!q.halo){
    const a=new Pen(q.c.width+4,q.c.height+4)
    for(const [u,v] of [[0,2],[2,0],[4,2],[2,4],[1,1],[3,3],[1,3],[3,1]])a.blit(q.c,u,v)
    a.g.globalCompositeOperation='source-in';a.rect(0,0,a.c.width,a.c.height,c)
    a.g.globalCompositeOperation='destination-out';a.blit(q.c,2,2)
    q.halo=a.c
  }
  p.blit(q.halo,x-2,y-2)
}
function marker(p,u,v){
  p.poly([u-7,v-8,u+7,v-8,u,v-1],ink,ink)
  p.poly([u-6,v-10,u+6,v-10,u,v-3],honey[0],ink)
  p.line(u-4,v-9,u+4,v-9,white)
}
export function createParts(l){
  const drawers=[]
  if(l.chest)for(let i=0;i<3;i++){
    const {x,z,w}=l.chest
    drawers.push([false,true].map(front=>{
      const p=new Pen(300,200,80,85)
      p.at(-x+z,-(x+z)/2,()=>pullout(p,l.t,x,z,w,i,front))
      return trim(p)
    }))
  }
  return {drawers,open:openArt(l),stains:l.mess.map(m=>litter(m.kind,m.seed))}
}
function border(p,a,hot=false){
  const {x,z,h,w,d}=a
  p.at(X,Y,()=>{
    p.fade(hot?.44:.17,()=>p.top(x,z,h,w,d,hot?'#96ffe5':'#fffad4'))
    const coords=[[x,z,h],[x+w,z,h],[x+w,z+d,h],[x,z+d,h]]
    for(let i=0;i<4;i++){
      const curr=coords[i],next=coords[(i+1)%4]
      p.fade(.6,()=>p.edge(curr,next,hot?'#136961':'#ac644a',2))
      p.edge(curr,next,hot?'#d6ffcd':white,1,hot?1:3)
      p.dot(...p.pt(...curr),hot?'#86ffdf':white,2)
    }
  })
}
export function paint(game,now){
  const {stage:s,level:l,parts,held,hover,aim,options,motion,walker:w}=game
  const state=w.visual()
  s.begin()
  const a=s.fx,p=s.over
  const bob=motion?Math.round(Math.sin(now/240)*2):0
  if(l.cat&&game.pet){
    const happy=now<game.petTill
    s.place(companion(game.pet,happy?2:motion&&now%3500<1600?1:0),36,...l.cat,{kind:'cat'})
    if(happy){
      const [u,v]=s.project(...l.cat)
      p.heart(u+12,v-27+bob,'#e34760')
      p.heart(u+21,v-33+bob,'#ff8895')
    }
  }
  if(parts.open[state.cupboard])s.place(parts.open[state.cupboard],34,0,0,0)
  if(l.chest&&state.drawer>=0){
    let {x,z}=l.chest,partsD=parts.drawers[state.drawer]
    s.place(partsD[0],41,x,z,0,{kind:'drawer'})
    s.place(partsD[1],44,x,z,0,{kind:'drawer'})
  }
  const done=!w.busy&&finished(l,state)
  for(let i=0;i<l.mess.length;i++){
    const m=l.mess[i]
    const [u,v]=s.project(m.x,m.z,m.h)
    if(state.cleared[m.key]){
      if(!motion||game.photo)continue
      const dt=(now-game.cleanedAt[m.key])/510
      if(dt>=0&&dt<1)for(let j=0;j<7;j++){
        p.fade(1-dt,()=>p.star(u+Math.cos(j*2.2)*(6+15*dt),v+Math.sin(j*2.2)*dt*15-7*dt,j%2?white:honey[0],j%3+2))
      }
      continue
    }
    s.place(parts.stains[i],52+i*.1,m.x,m.z,m.h,{kind:'mess',m})
    if(!game.photo&&game.mark===m&&game.showUntil>now)marker(p,u,v-12+bob)
  }
  if(!game.photo&&game.drag?.sweep)scrubFx(p,...game.pointer,now,game.drag.hit.m.kind)
  const boxes=l.boxes.map((box,i)=>({box,i,left:remaining(l,state,i)})).filter(b=>b.left.length)
  const show=!held&&!game.home&&!game.photo&&(!Object.keys(state.placed).length||game.showUntil>now)
  for(const {box:b,i,left} of boxes){
    const open=b.open||game.opened.has(i)||left.length<b.items.length
    const [u,v]=s.project(b.x,b.z)
    const w=b.size[0],d=b.size[1]
    {
      a.fade(.2,()=>a.oval(u+2,v+4,(w+d)*.50,(w+d)*.24,'#773f50'))
    }
    s.place(carton(b,open),60+(b.x+b.z)*.025,b.x,b.z,0,{kind:'box',i,left:left.length})
    if(show&&boxes[0].i===i&&!game.mark)marker(p,Math.round(u),Math.round(v-b.size[2]-(w+d)/4-(open?15:2)+bob))
  }
  for(const item of l.items){
    const o=state.placed[item.key]
    if(!o||held?.item===item&&held.job.picked)continue
    if(o.area==='storage')continue
    const f=surface(l,o)
    if(f.inside){
      if(state.cupboard===f.inside)s.place(...cabinetItem(l,f,item,o),{kind:'item',item})
      continue
    }
    if(f.tag==='drawer'&&f.index!==state.drawer)continue
    const {x,z}=o, q=sprite(item.id,o.turned)
    const [u,v]=s.project(x,z,f.h)
    const dt=now-game.dropAt
    const lift=motion&&game.dropKey===item.key&&dt<210?Math.sin(Math.PI*dt/210)*3:0
    if(!q.shaded){
      const pen=new Pen(q.c.width+8,q.c.height+12,q.ox+4,q.oy+5)
      pen.fade(.22,()=>pen.oval(0,0,Math.round(q.c.width*.38),Math.min(5,Math.round(q.c.width*.14)),'#5e3443'))
      pen.blit(q.c,-q.ox,-q.oy)
      q.shaded=pen
    }
    const layer=f.tag==='drawer'?42:60+(x+z)*.025
    s.place(q.shaded,layer+v*.001+(o.order||0)*1e-8,x,z,f.h,{kind:'item',item},lift)
    if(item.start&&!item.decoration&&!state.tidied[item.key]&&item!==held?.item&&!game.photo&&!game.home){
      p.star(u+7,v-q.oy-2+bob,ink,5);p.star(u+7,v-q.oy-2+bob,honey[0],4)
    }
    if(motion&&game.dropKey===item.key&&dt<430){
      for(let j=0;j<5;j++)p.star(u+Math.cos(j*2)*17,v-8-13*dt/430+Math.sin(j*2)*9,j%2?white:honey[0],dt<260?3:1)
    }
  }
  const [ax,ay]=s.project(w.x,w.z)
  const blink=motion&&now%3650<135
  const actor=girl(game.save.look||0,w.dir,w.back,w.step,w.pose,blink)
  // A line to the camera increases x, z and height by the same amount.
  // Let the nearest solid hide her feet when she walks behind furniture.
  let depth=60+(w.x+w.z)*.025
  for(const [x,z,width,d,h,order] of l.solids){
    if(order&&Math.max(0,x-w.x,z-w.z)<Math.min(x+width-w.x,z+d-w.z,h))
      depth=Math.min(depth,order-.1)
  }
  s.place(actor,depth,w.x,w.z,0,{actor:true})
  const who=document.getElementById('who')
  const near=Math.abs(game.pointer[0]-ax)<12&&game.pointer[1]<ay&&game.pointer[1]>ay-50
  who.hidden=game.home||game.photo||!!held||w.busy||(!near&&now>game.greeting)
  if(!who.hidden){
    who.textContent=game.save.profile?.name||'Seashell'
    who.style.left=((l.flip?W-ax:ax)/W*100)+'%';who.style.top=((ay-58)/H*100)+'%'
  }
  if(!game.photo)for(const q of w.queue)if(q.dest&&q.dest.area!=='storage'){
    const f=surface(l,q.dest)
    if(f.inside||f.tag==='drawer'&&f.index!==state.drawer)continue
    const [u,v]=s.project(q.dest.x,q.dest.z,f.h)
    a.fade(.8,()=>a.oval(u,v,8,3,'#9be5d0',cream))
    a.star(u,v-1,white,3)
  }
  if(held){
    if(aim&&l.byKey[aim.area]&&game.showUntil>now)border(a,l.byKey[aim.area],true)
    if(game.showUntil>now&&game.suggested){
      const o=game.suggested,f=surface(l,o)
      const [u,v]=s.project(o.x,o.z,f.h)
      marker(p,u,v-10+bob)
    }
    const q=sprite(held.item.id,held.turned)
    if(aim){
      const f=surface(l,aim)
      const [u,v]=s.project(aim.x,aim.z,f.h)
      p.oval(u,v,10,4,'#4c837a','#ffffee')
      p.oval(u,v,7,2,'#a8efb0')
      outline(p,q,u-q.ox,v-q.oy)
      p.fade(.85,()=>p.blit(q.c,u-q.ox,v-q.oy))
    }else{
      const [u,v]=game.pointer
      p.oval(u,v,6,6,blush[2],ink)
      p.line(u-3,v-3,u+2,v+2,white,2)
      p.line(u-3,v+2,u+2,v-3,white,2)
    }
  }else if(!game.photo&&hover&&(hover.kind==='box'||hover.kind==='item'||hover.kind==='cat'||hover.kind==='mess')){
    const e=s.moving.find(e=>e.kind===hover.kind&&e.item===hover.item&&e.i===hover.i&&e.m===hover.m)
    if(e)outline(p,e.p,e.u,e.v)
  }
  if(!game.photo&&motion){
    const rng=random(l.seed)
    for(let i=0;i<30;i++){
      const x=X-115+rng()*235,y=Y-40+rng()*174,t=now/1100+i*2.7
      const m=Math.sin(t)
      if(m>.1)p.fade(.8*m,()=>p.star(x+5*Math.sin(t*.64),y+7*Math.cos(t*.33),white,m>.98&&i%3===0?2:1))
    }
    if(done&&now-game.finishAt<3000){
      const a=(now-game.finishAt)/3000
      for(let i=0;i<46;i++){
        const v=rng()*Math.PI*2,r=200*rng()+35
        p.fade(1-a,()=>p.star(250+Math.cos(v)*r*a,208+Math.sin(v)*r*a-230*a+235*a*a,shapes[i%4],i%3+2))
      }
    }
  }
  s.draw()
}
