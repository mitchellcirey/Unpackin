import {W,H,X,Y} from './room.js'
import {names} from './rules.js'
import {footprint} from './support.js'
import {white,pine} from './pixel.js'
import {sprite} from './items.js'
const $=id=>document.getElementById(id)
const clip=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))

// Small corner marks show which plane will receive a drop. Use the projected
// footprint for the ground shadow, including the turned width and depth.
export function restingMark(g,pen,spot,hot){
  const base=g.level.byKey[spot.area]
  const [width,depth]=footprint(g.held.item,spot.turned)
  const x=spot.x-width/2,z=spot.z-depth/2,h=base.h
  pen.at(X,Y,()=>{
    if(base.tag!=='floor'){
      const {x,z,w,d}=base
      pen.fade(hot?.36:.17,()=>pen.top(x,z,h,w,d,'#b2ffe0',pine[4]))
      for(const [a,b,u,v] of [[x,z,1,1],[x+w,z,-1,1],[x,z+d,1,-1],[x+w,z+d,-1,-1]]){
        const k=Math.min(w/3,d/3,6)
        for(const end of [[a+k*u,b,h],[a,b+k*v,h]]){
          pen.edge([a,b,h],end,'#337c72',2)
          pen.edge([a,b,h],end,white)
        }
      }
    }
    pen.fade(.72,()=>pen.top(x,z,h,width,depth,'#64d6a1','#245f60'))
    pen.top(x+.7,z+.7,h,width-1.4,depth-1.4,null,'#e5ffbb')
  })
}

export function nameTarget(g){
  if(g.aim)return names[g.level.byKey[g.aim.area].tag]||'surface'
  const [u,v]=g.pointer,unit=g.cabinetAt(u,v)
  if(unit)return 'Open '+unit.label
  if(g.state.drawer<0&&g.drawerAt(u,v)>=0)return 'Open dresser'
  return ''
}
export function prompt(g,text,apply){
  const bar=$('hintbar')
  const confirm=document.createElement('button')
  confirm.className='actionConfirm'
  confirm.id='applyHint'
  confirm.textContent=apply
  confirm.onpointerdown=e=>e.stopPropagation()
  confirm.onclick=()=>{
    if(g.held&&g.suggested)g.drop(g.suggested)
    else if(g.mark)g.clean(g.mark)
    $('board').focus({preventScroll:true})
  }
  bar.replaceChildren(text,confirm)
  bar.hidden=false
  g.msgUntil=g.showUntil=performance.now()+10000
  g.dirty=true
}

// A fingertip hides the cursor on a phone. Show a magnified crop of the
// actual rendered room, and run placement through the very same surface test.
export function magnify(g,now){
  const panel=$('magnifier'),d=g.drag
  if(!g.held||g.home||g.photo||d?.type!=='touch'||!d.moved||d.panning||$('panel').open){
    if(!panel.hidden)panel.hidden=true
    return
  }
  if(!panel.hidden&&d.lastLens&&now-d.lastLens<31&&d.lensX===g.pointer[0]&&d.lensY===g.pointer[1])return
  const c=$('detail'),ctx=c.getContext('2d')
  const [u,v]=g.pointer,r=g.stage.canvas.getBoundingClientRect()
  d.lensX=u;d.lensY=v;d.lastLens=now
  const px=r.left+(g.level.flip?W-u:u)*r.width/W,py=r.top+v*r.height/H
  const art=sprite(g.held.item.id,g.held.turned)
  const k=Math.min(clip(2.6*W/r.width,1.25,3.2),c.height*.68/(art.oy+6),c.width/(art.c.width+22))
  const sw=c.width/k,sh=c.height/k
  const [cx,cy]=g.aim?g.stage.project(g.aim.x,g.aim.z,g.level.byKey[g.aim.area].h):[u,v]
  ctx.fillStyle=g.level.t.sky[0];ctx.fillRect(0,0,c.width,c.height)
  ctx.save();ctx.imageSmoothingEnabled=false
  if(g.level.flip){ctx.translate(c.width,0);ctx.scale(-1,1)}
  ctx.drawImage(g.stage.canvas,Math.round(cx-sw/2),Math.round(cy-sh*.69),sw,sh,0,0,c.width,c.height)
  ctx.restore()
  const label=nameTarget(g)
  $('targetName').textContent=label||'Needs space'
  panel.classList.toggle('invalid',!label)
  panel.hidden=false
  const w=panel.offsetWidth,h=panel.offsetHeight
  const above=py>h+68
  let x=px-w/2,y=py-h-55
  if(!above){
    x=px>innerWidth/2?px-w-44:px+44
    y=py-h*.7
  }
  panel.style.transform='translate('+Math.round(clip(x,5,innerWidth-w-5))+'px,'+Math.round(clip(y,6,innerHeight-h-6))+'px)'
}
