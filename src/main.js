import { drawTitle } from './title.js'
import { awards,measure,awardIcon,showAwards } from './awards.js'
import { showFriends,initFriends } from './friends.js'
import { showAlbum,card,modes } from './album.js'
import { storyLength,upgrade } from './campaign.js'
import { Stage } from './stage.js'
import { chapters,makeLevel } from './levels.js'
import { itemFor,sprite } from './items.js'
import { fresh,remaining,surface,progress,finished,validate,names } from './rules.js'
import { collisionSpaces,hitPoint,settle,bestSpot } from './support.js'
import { showUnit,unitAt,closeUnit } from './cupboards.js'
import { Walker } from './walker.js'
import { settings as openSettings } from './preferences.js'
import { showProfile,updateProfile } from './profile.js'
import { sky } from './sky.js'
import { W,H } from './room.js'
import { createParts,paint } from './motion.js'
import { messLabel } from './mess.js'
import { prompt as offerHint } from './placement.js'
import { Sound } from './audio.js'
import { decorate } from './icons.js'
const $=id=>document.getElementById(id),now=()=>performance.now()
const storageKey='little-landing.v2'
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function read(){
  try{return JSON.parse(localStorage.getItem(storageKey))||{}}catch{return {}}
}
const boxNames=['Keepsakes','Clothes','Odds & ends']

class Game{
  constructor(){
    this.save=upgrade(read())
    this.save.rooms??={}
    this.index=this.save.index||0
    this.image=new Image()
    this.image.src=ASSETS.window
    this.stage=new Stage($('world'))
    this.sound=new Sound(this.save.volume??.68)
    this.motion=this.save.motion??!matchMedia('(prefers-reduced-motion: reduce)').matches
    this.pointer=[250,230]
    this.zoom=1;this.pan=[0,0]
    this.ready=false
    this.photo=false
    decorate()
  }
  get pet(){return this.save.pet==='No pet'?null:this.save.pet||'Cat'}
  async start(){
    await Promise.all([this.image.decode(),document.fonts.ready])
    document.body.classList.toggle('still',!this.motion)
    document.body.style.setProperty('--harbor','url("'+ASSETS.window+'")')
    this.controls()
    this.load(this.index,true)
    $('mainMenu').prepend(drawTitle())
    this.menu(true)
    initFriends(this)
    updateProfile(this)
    this.ready=true
    if(location.protocol==='https:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
    const touchDevice=matchMedia('(pointer:coarse)')
    let last=now(),elapsed=0,moveAt=0
    const tick=t=>{
      const dt=Math.min((t-last)/1000,.08);last=t
      if(!document.hidden&&this.motion&&!$('panel').open){
        elapsed+=dt
        if(this.home)this.walker.stroll(dt)
        else if(this.zoom>1&&this.held&&this.drag?.moved&&!this.drag.panning)this.panAtEdge(t,dt)
        if(!this.skyTick||t-this.skyTick>(this.home?90:200)){
          this.skyTick=t
          sky($('sky'),this.level,this.home,elapsed*(this.home?1:.3))
          if(this.home)drawTitle(elapsed)
        }
      }
      if(!document.hidden&&!this.home&&!$('panel').open&&this.walker.walking){
        this.walker.tick(dt)
        if(t-moveAt>=(touchDevice.matches?30:15)||!this.walker.walking){
          moveAt=t;this.dirty=true
        }
      }
      if(!document.hidden&&(!$('panel').open||this.dirty)){
        if(this.msgUntil&&t>this.msgUntil){this.msgUntil=0;this.hud()}
        if(this.petTill&&t>=this.petTill){this.petTill=0;this.dirty=true}
        if(this.greeting&&t>=this.greeting){this.greeting=0;this.dirty=true}
        if(this.dirty||this.motion&&t-this.lastFrame>=65){
          paint(this,t)
          this.lastFrame=t;this.dirty=false
        }
        if(this.readyNext&&!this.home&&!$('panel').open&&!this.walker.busy&&!this.held&&!this.drag){
          if(t>=this.readyNext&&finished(this.level,this.state))this.load(this.index+1)
          else this.showNext(t)
        }
      }
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  menu(on){
    if(on)this.walker.flush()
    this.home=on
    if(this.save.profile)updateProfile(this)
    if(!on){
      this.greeting=now()+3000
      if(!this.walker.busy)this.walker.rest()
      this.walker.tour=null;this.walker.till=null;this.walker.idleTime=0
    }
    this.stopNext()
    this.cancel()
    this.hideTip()
    this.hover=null;this.drag=null;this.fit()
    $('board').inert=on
    document.body.classList.toggle('home',on)
    if(on){
      const {totals,won}=measure(this)
      const started=totals.placed||totals.clean||this.index
      $('play').querySelector('span').textContent=started?'Continue':'Play'
      $('totals').innerHTML='<span>'+totals.album+' / '+storyLength+' rooms</span><span>'+Object.keys(won).length+' / '+awards.length+' awards</span><div class="ruler"><i style="width:'+100*totals.album/storyLength+'%"></i></div>'
      $('play').focus({preventScroll:true})
    }else $('board').focus({preventScroll:true})
    this.dirty=true
  }
  earnedAward(){
    if(!this.earned?.length||this.showing||$('panel').open)return
    const key=this.earned.shift()
    const prize=$('prize')
    prize.replaceChildren(awardIcon(key.id),'Award  ·  '+key.name)
    this.showing=true
    prize.hidden=false
    for(const animation of prize.getAnimations())animation.currentTime=0
    setTimeout(()=>{this.showing=false;prize.hidden=true;this.earnedAward()},2350)
  }
  event(name){
    measure(this,name)
    this.persist()
    this.earnedAward()
  }
  load(i,boot=false){
    if(!boot&&this.walker?.busy){
      this.cancel()
      this.walker.flush()
    }
    this.index=i
    this.level=makeLevel(i)
    const data=this.save.rooms[i]
    this.state=validate(this.level,data)?settle(this.level,structuredClone(data),!!this.pet):fresh(this.level,!!this.pet)
    this.walker=new Walker(this)
    this.opened=new Map()
    this.history=[]
    this.held=this.hover=this.aim=this.drag=null
    this.showUntil=this.petTill=this.msgUntil=0
    this.readyNext=0
    this.mark=null;this.cleanedAt={};this.finishAt=-10000
    this.dropAt=-10000;this.dropKey=null
    this.parts=createParts(this.level)
    $('world').classList.toggle('reflected',!!this.level.flip)
    this.stage.setLevel(this.level,this.image)
    this.fit()
    if(!boot)this.menu(false)
    this.hud()
    measure(this)
    this.persist()
    paint(this,now())
    this.lastFrame=now()
  }
  persist(){
    this.save.index=this.index
    if(this.index>=storyLength)this.save.endless=this.index
    this.save.rooms[this.index]=this.state
    this.save.motion=this.motion;this.save.volume=this.sound.volume
    try{localStorage.setItem(storageKey,JSON.stringify(this.save));this.noSave=false}catch{this.noSave=true}
    this.live?.broadcast()
  }
  showNext(t=now()){
    const left=this.readyNext?Math.max(1,Math.ceil((this.readyNext-t)/1000)):0
    if(left===this.shownSeconds)return
    this.shownSeconds=left
    $('stay').hidden=!left
    $('nextLabel').textContent=left?'Next room in '+left:'Room complete'
  }
  stopNext(){
    this.readyNext=0
    this.nextAfterClose=false
    this.showNext()
  }
  startNext(){
    if(!this.save.auto||this.home||this.held||this.walker.busy||!finished(this.level,this.state))return
    if($('panel').open){this.nextAfterClose=true;return}
    this.readyNext=now()+5000
    this.showNext()
  }
  update(){
    this.dirty=true
    if(!this.walker.busy){measure(this);this.earnedAward()}
    this.msgUntil=0
    if(!finished(this.level,this.state))this.stopNext()
    this.hud()
    this.persist()
  }
  say(message,duration=2000){
    this.msgUntil=now()+duration
    $('hintbar').textContent=message
    $('hintbar').hidden=false
    $('finish').hidden=true
  }
  hud(){
    const {amount:n,total}=progress(this.level,this.walker.visual(true))
    $('name').textContent=this.level.title
    $('roomNo').textContent=String(this.index+1).padStart(2,'0')
    $('count').textContent=n+' / '+total
    $('fill').style.width=n*100/total+'%'
    $('undo').disabled=!this.history.length&&!this.held
    $('rotate').hidden=$('cancel').hidden=!this.held
    const storing=!!this.held
    $('storage').title=storing?'Put in storage (B)':'Belongings and storage (B)'
    $('storage').setAttribute('aria-label',$('storage').title)
    $('storage').classList.toggle('store',storing)
    $('storage').dataset.label=storing?'Store':'Items'
    $('cabinet').hidden=!this.level.units.length
    $('cabinet').classList.toggle('store',!!this.state.cupboard||this.state.drawer>=0)
    document.body.classList.toggle('holding',storing)
    const done=finished(this.level,this.state)&&!this.held&&!this.walker.busy
    $('finish').hidden=!done
    $('hintbar').hidden=done
    if(this.held){
      const {item}=this.held
      const chip=document.createElement('canvas'),art=sprite(item.id,this.held.turned)
      chip.width=42;chip.height=38
      const c=chip.getContext('2d'),k=Math.min(1,40/art.c.width,36/art.c.height)
      c.imageSmoothingEnabled=false
      c.drawImage(art.c,Math.round((42-k*art.c.width)/2),Math.round((38-k*art.c.height)/2),Math.round(k*art.c.width),Math.round(k*art.c.height))
      $('hintbar').innerHTML='<b>'+itemFor(item.id).name+'</b><span>Pick a surface</span>'
      $('hintbar').prepend(chip)
    }else if(this.walker.busy){
      const q=this.walker.queue[0]
      $('hintbar').textContent=this.save.profile.name+(q.mess?' is cleaning':' is moving the '+itemFor(q.item.id).name.toLowerCase())+(this.walker.queue.length>1?'  ·  '+this.walker.queue.length+' moves':'')
    }else if(this.level.mode==='arrange')$('hintbar').textContent='Move each marked item anywhere it fits'
    else $('hintbar').textContent=this.level.mess.some(m=>!this.state.cleared[m.key])?(this.level.boxes.length?'Unpack & clean  ·  Tap or sweep':'Tap or sweep up the mess'):n===0?'Pick a box to unpack':''
    this.hideTip()
    this.dirty=true
  }
  take(item){
    if(!item||this.held)return
    this.stopNext()
    $('board').focus({preventScroll:true})
    this.held={item,job:this.walker.pick(item),priorUnit:this.state.cupboard,turned:this.state.placed[item.key]?.turned||false,prior:this.state.drawer}
    this.mark=null;this.hover=null;this.showUntil=0;this.msgUntil=0
    const box=this.level.boxes[item.box]
    const opening=box&&!box.open&&!this.opened.has(item.box)&&remaining(this.level,this.state,item.box).length===box.items.length
    if(opening)this.opened.set(item.box,now())
    this.sound.play(opening?'open':'unpack',.97+Math.random()*.12)
    this.recalculate()
    this.aim=null
    this.hud()
  }
  recalculate(){
    const {item,turned}=this.held
    this.options=collisionSpaces(this.level,this.state,item,turned,!!this.pet)
    this.aim=this.target(...this.pointer)
    this.dirty=true
  }
  turn(){
    if(!this.held)return
    this.held.turned=!this.held.turned
    this.recalculate();this.hud()
    this.showUntil=0
    this.sound.play('unpack',1.3,.65)
  }
  cancel(){
    if(!this.held)return
    this.state.drawer=this.held.prior
    this.state.cupboard=this.held.priorUnit
    this.walker.cancel()
    this.held=this.aim=null;this.showUntil=0;this.msgUntil=0
    this.hud()
  }
  undo(){
    if(this.held)this.cancel()
    else if(this.history.length){
      this.walker.clear()
      this.state=this.history.pop();this.update()
      this.sound.play('unpack',.9)
    }
  }
  record(){
    this.history.push(structuredClone(this.state))
    if(this.history.length>100)this.history.shift()
  }
  drop(o=this.aim){
    if(!this.held||!o)return false
    const {item,prior,job}=this.held
    if(o.area!=='storage'&&!this.options.some(q=>q.area.key===o.area&&q.free(o.x,o.z)))return false
    this.record()
    this.history.at(-1).drawer=prior
    this.history.at(-1).cupboard=this.held.priorUnit
    const area=surface(this.level,o)
    if(area.tag==='drawer')this.state.drawer=area.index
    if(area.inside)this.state.cupboard=area.inside
    this.state.turns++
    this.state.placed[item.key]={...o,order:this.state.turns}
    if(item.start)this.state.tidied[item.key]=true
    job.last=item.box>=0&&!job.from&&!remaining(this.level,this.state,item.box).length
    this.held=this.hover=this.aim=null;this.showUntil=0
    this.walker.send(job,o)
    this.update()
    return true
  }
  onPick(q){
    this.sound.play('unpack',1.12,.52)
    this.dirty=true
  }
  arrive(q){
    if(q.mess){
      this.cleanedAt[q.mess.key]=now()
      this.sound.play(['coffee','water','paint','paw'].includes(q.mess.kind)?'soft':'unpack',.82+Math.random()*.4,.93)
    }else{
      this.dropAt=now();this.dropKey=q.item.key
      this.sound.play(itemFor(q.item.id).material,.94+Math.random()*.1)
      if(q.last)setTimeout(()=>this.sound.play('fold',1.02,.72),180)
      if(q.dest.area==='storage')this.sound.play('fold',.82,.6)
    }
    if(!this.walker.busy&&finished(this.level,this.state)&&this.history.length&&!finished(this.level,this.history.at(-1))){
      this.finishAt=now()
      this.startNext()
    }
    this.update()
  }
  clean(m){
    if(!m||this.state.cleared[m.key])return
    this.record()
    this.state.cleared[m.key]=true
    this.state.turns++
    this.mark=null;this.hover=null
    this.walker.wipe(m)
    this.update()
  }
  drawerAt(u,v){
    const c=this.level.chest
    if(!c)return -1
    const [x0,y0]=this.stage.project(c.x,c.z,c.h)
    const n=u-x0,m=v-y0-n/2
    return n>=-2&&n<=c.w+2&&m>=-1&&m<38?clamp(Math.floor((m-1)/12),0,2):-1
  }
  open(i){
    this.state.cupboard=null
    this.state.drawer=this.state.drawer===i?-1:i
    if(this.held)this.recalculate()
    this.sound.play('fold',this.state.drawer<0?1.16:.82,.7)
    this.update()
  }
  cabinetAt(u,v,pad=0,hit){
    const unit=unitAt(this.level,u,v,pad)
    if(!unit)return null
    if(this.state.drawer>=0&&this.stage.surfaces(u,v).some(a=>a.tag==='drawer'&&a.index===this.state.drawer))return null
    if(hit===undefined)hit=this.stage.hit(u,v,0)
    if(hit&&hit.kind!=='item')return null
    return unit
  }
  target(u,v){
    if(!this.held)return null
    const hit=this.stage.hit(u,v,0)
    if(this.cabinetAt(u,v,0,hit))return null
    if(hit?.kind==='box'&&remaining(this.level,this.state,hit.i).some(it=>it!==this.held.item))return null
    return hitPoint(this.stage,this.options,u,v)
  }
  hint(){
    $('board').focus({preventScroll:true})
    if(!this.held){
      const item=this.level.items.find(i=>!i.decoration&&(i.start?!this.state.tidied[i.key]:!this.state.placed[i.key]))
      if(!item){
        this.mark=this.level.mess.find(m=>!this.state.cleared[m.key])
        if(!this.mark){if(this.walker.busy)this.walker.flush();else this.say('All done!');return}
        this.showUntil=now()+5500
        offerHint(this,messLabel(this.mark.kind),'Clean here')
        this.dirty=true
        return
      }
      this.take(item)
    }
    const {item,turned}=this.held
    let o
    if(this.level.chest&&itemFor(item.id).tags[0]==='drawer'){
      for(const i of new Set([this.state.drawer,0,1,2])){
        if(i<0)continue
        const trySpot=bestSpot(this.level,{...this.state,drawer:i},item,turned,!!this.pet)
        if(trySpot&&this.level.byKey[trySpot.area].tag==='drawer'){
          this.state.drawer=i;this.recalculate();o=trySpot;break
        }
      }
    }
    o??=bestSpot(this.level,this.state,item,turned,!!this.pet)
    if(!o){this.say('Try Turn or Store to put it aside');return}
    const f=this.level.byKey[o.area]
    this.suggested=this.aim=o
    this.showUntil=now()+6000
    offerHint(this,'Try the '+(names[f.tag]||'surface'),'Place here')
    this.dirty=true
  }
  fit(){
    this.zoom=1;this.pan=[0,0];this.resize()
  }
  resize(){
    sky($('sky'),this.level,this.home)
    this.transform()
  }
  transform(){
    const el=$('world')
    this.pan=this.pan.map((a,i)=>{
      const extent=(i?el.offsetHeight:el.offsetWidth)*this.zoom
      const limit=Math.max(0,(extent-(i?innerHeight:innerWidth))*.5+Math.min(extent*.26,140))
      return this.zoom===1?0:clamp(a,-limit,limit)
    })
    el.style.transform='translate(-50%, -50%) translate('+this.pan[0]+'px,'+this.pan[1]+'px) scale('+this.zoom+')'
    $('minus').disabled=this.zoom<=1
    $('plus').disabled=this.zoom>=2.5
  }
  scale(n,x=innerWidth/2,y=innerHeight/2){
    let next=clamp(this.zoom+n,1,2.5)
    this.pan=this.pan.map((q,i)=>{
      let d=(i?y-innerHeight/2:x-innerWidth/2)
      return next===1?0:Math.round(d+(q-d)*next/this.zoom)
    })
    this.zoom=next;this.transform()
  }
  // A short dwell at the edge lets one finger cross a zoomed room.
  // Keep recasting under that finger as the room slides underneath it.
  panAtEdge(t,dt){
    const d=this.drag
    if(d.type!=='touch'||d.clientX===undefined)return
    const w=innerWidth,h=innerHeight,margin=Math.min(50,Math.min(w,h)*.1)
    const rate=(n,max)=>clamp((margin-n)/margin,0,1)-clamp((n-max+margin)/margin,0,1)
    const rx=rate(d.clientX,w),ry=rate(d.clientY,h)
    if(!rx&&!ry){d.edgeAt=0;return}
    if(!d.edgeAt){d.edgeAt=t;return}
    const speed=clamp((t-d.edgeAt-135)/225,0,1)*dt*310
    if(speed<=0)return
    const r=this.stage.canvas.getBoundingClientRect()
    const step=(rate,a,b,size)=>clamp(rate*speed,Math.min(0,size-18-b),Math.max(0,18-a))
    const dx=step(rx,r.left,r.right,w),dy=step(ry,r.top,r.bottom,h)
    if(!dx&&!dy)return
    this.pan[0]+=dx;this.pan[1]+=dy
    this.transform()
    this.pointer=this.local(d)
    this.aim=this.target(...this.pointer)
    this.dirty=true
  }
  local(e){
    const r=this.stage.canvas.getBoundingClientRect()
    return [(this.level.flip?r.right-e.clientX:e.clientX-r.x)*W/r.width,(e.clientY-r.y)*H/r.height]
  }
  hideTip(){
    $('tip').hidden=true
    $('board').style.cursor=this.held?'grabbing':this.zoom>1?'grab':'default'
  }
  over(e){
    this.pointer=this.local(e)
    const [x,y]=this.pointer
    this.dirty=true
    if(this.held){
      this.held.moved=true
      this.aim=this.target(x,y)
      if(this.msgUntil&&this.showUntil<=now()&&this.aim){this.msgUntil=0;this.hud()}
      return
    }
    if(e.pointerType==='touch')return
    this.hover=this.stage.hit(x,y)
    const q=this.hover,d=this.drawerAt(x,y),unit=unitAt(this.level,x,y)
    const label=q?.kind==='mess'?messLabel(q.m.kind):q?.kind==='item'?itemFor(q.item.id).name:q?.kind==='cat'?'Pet your '+this.pet.toLowerCase():q?.kind==='box'?
      ((this.level.labels||boxNames)[q.i]+'  ·  '+q.left+' left'):q?.kind==='drawer'||d>=0?((q?.kind==='drawer'||d===this.state.drawer)?'Close drawer':'Open drawer'):unit?'Open '+unit.label.toLowerCase():null
    if(!label){this.hideTip();return}
    const tip=$('tip')
    tip.textContent=label;tip.hidden=false
    tip.style.left=clamp(e.clientX-tip.offsetWidth/2,8,innerWidth-tip.offsetWidth-8)+'px'
    tip.style.top=Math.max(e.clientY-62,6)+'px'
    $('board').style.cursor='pointer'
  }

  play(index=this.index){
    if(!this.save.intro)showProfile(this,true,index)
    else if(index===this.index)this.menu(false)
    else this.load(index)
  }
  controls(){
    $('profile').onclick=()=>showProfile(this)
    $('play').onclick=()=>{this.sound.play('click',.9,.5);this.play()}
    $('home').onclick=()=>this.menu(true)
    $('levels').onclick=()=>this.album()
    $('badges').onclick=()=>showAwards(this)
    $('friends').onclick=()=>showFriends(this)
    const board=$('board')
    // Some touch browsers send the synthetic click to a button in a newly
    // opened dialog. Only a fresh pointer-down there can operate that dialog.
    let boardPress=false
    window.addEventListener('pointerdown',e=>{boardPress=board.contains(e.target)},true)
    $('panel').addEventListener('click',e=>{
      if(boardPress&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
    },true)
    const touches=new Map()
    const gesture=()=>{
      const [a,b]=[...touches.values()]
      return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,len:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))}
    }
    let pinch
    // A first finger can be the start of a pinch. Only act once it has
    // committed to a tap or a drag, especially over a spill or sealed box.
    const applyPress=d=>{
      d.pending=false
      const hit=d.hit
      if(d.sweep)this.clean(hit.m)
      else if(hit?.kind==='item')this.take(hit.item)
      else if(hit?.kind==='box')this.take(remaining(this.level,this.state,hit.i)[0])
    }
    const stopTouch=()=>{
      if(this.drag&&!this.drag.holding&&this.held)this.cancel()
      if(this.held){this.held.moved=false;this.aim=null}
      this.drag=null
      $('magnifier').hidden=true
      this.dirty=true
    }
    board.addEventListener('contextmenu',e=>{e.preventDefault();this.turn()})
    board.addEventListener('pointerdown',e=>{
      if(e.pointerType==='touch'){
        touches.set(e.pointerId,[e.clientX,e.clientY])
        board.setPointerCapture(e.pointerId)
        if(touches.size>1){
          stopTouch();pinch=gesture()
          return
        }
      }
      if(e.button!==0&&e.button!==1||!e.isPrimary)return
      const [x,y]=this.pointer=this.local(e)
      const hit=e.pointerType==='touch'?(this.stage.hit(x,y,0)||this.stage.hit(x,y,5)):this.stage.hit(x,y,1)
      let drawer=this.drawerAt(x,y)
      const drag=this.drag={type:e.pointerType,x:e.clientX,y:e.clientY,pan:this.pan.slice(),id:e.pointerId,holding:!!this.held,hit,drawer}
      board.setPointerCapture(e.pointerId)
      if(e.button===1||(!hit&&!this.held&&drawer<0&&this.zoom>1&&!unitAt(this.level,x,y)))drag.panning=true
      else if(!this.held){
        drag.sweep=hit?.kind==='mess'
        if(e.pointerType==='touch')drag.pending=true
        else applyPress(drag)
      }else this.aim=this.target(x,y)
      this.hideTip();this.dirty=true
    })
    board.addEventListener('pointermove',e=>{
      if(touches.has(e.pointerId))touches.set(e.pointerId,[e.clientX,e.clientY])
      if(pinch&&touches.size>1){
        const next=gesture()
        this.scale(this.zoom*(next.len/pinch.len-1),pinch.x,pinch.y)
        if(this.zoom>1){
          this.pan[0]+=next.x-pinch.x;this.pan[1]+=next.y-pinch.y
          this.transform()
        }
        pinch=next
        return
      }
      if(pinch)return
      const d=this.drag
      if(d&&e.pointerId!==d.id)return
      if(d){
        const x=e.clientX-d.x,y=e.clientY-d.y
        d.clientX=e.clientX;d.clientY=e.clientY
        if(x*x+y*y>42)d.moved=true
        if(d.pending){
          if(!d.moved)return
          applyPress(d)
        }
        if(d.sweep){
          const [u,v]=this.local(e),[a,b]=this.pointer
          // Fast swipes can cross a whole spill between two touch samples.
          const steps=Math.min(110,Math.max(1,Math.ceil(Math.hypot(u-a,v-b)/5)))
          for(let i=1;i<=steps;i++){
            const hit=this.stage.hit(a+(u-a)*i/steps,b+(v-b)*i/steps,5)
            if(hit?.kind==='mess')this.clean(hit.m)
          }
          this.pointer=[u,v]
          this.dirty=true
          return
        }
        if(d.panning){
          this.pan=[clamp(d.pan[0]+x,-innerWidth*this.zoom*.35,innerWidth*this.zoom*.35),clamp(d.pan[1]+y,-innerHeight*this.zoom*.35,innerHeight*this.zoom*.35)]
          this.transform()
          return
        }
      }
      this.over(e)
    })
    board.addEventListener('pointerup',e=>{
      touches.delete(e.pointerId)
      if(pinch){if(!touches.size)pinch=null;return}
      const d=this.drag
      if(!d||d.id!==e.pointerId)return
      this.drag=null
      $('magnifier').hidden=true
      const [u,v]=this.pointer=this.local(e)
      if(d.pending)applyPress(d)
      if(d.panning||d.sweep){this.dirty=true;return}
      const unit=this.cabinetAt(u,v,e.pointerType==='touch'?2:0)
      if(this.held){
        if(!d.holding&&!d.moved)return
        this.aim=this.target(u,v)
        if(unit){showUnit(this,unit);return}
        const di=this.drawerAt(u,v)
        if(di>=0&&e.pointerType==='touch'&&this.state.drawer<0){
          showUnit(this,this.level.units.find(q=>q.key==='chest'));return
        }
        if(di>=0&&this.state.drawer<0&&d.holding&&!d.moved&&this.level.byKey[this.aim?.area]?.tag!=='drawer'){
          this.open(di);this.aim=this.target(u,v);return
        }
        if(this.drop())return
        this.held.moved=true
        const support=this.stage.surfaces(u,v).find(a=>a.tag!=='drawer'||a.index===this.state.drawer)
        if(support&&names[support.tag])this.say('No space here on the '+names[support.tag]+'. Try Turn.')
        else this.say(this.level.units.length?'Try open floor, a shelf or Cabinet':'Try another spot or tap Store')
      }else if(d.hit?.kind==='cat'){
        this.event('pet');this.petTill=now()+1400;this.sound.play('soft',1.3,.72)
      }else if(d.hit?.kind==='drawer')this.open(this.state.drawer)
      else if(!d.hit&&unit)showUnit(this,unit)
      else if(d.drawer>=0){
        if(e.pointerType==='touch')showUnit(this,this.level.units.find(q=>q.key==='chest'))
        else this.open(d.drawer)
      }
      this.dirty=true
    })
    board.addEventListener('pointerleave',()=>{
      if(!this.drag){this.hover=null;this.hideTip();if(this.held)this.held.moved=false}
    })
    board.addEventListener('pointercancel',e=>{stopTouch();touches.delete(e.pointerId);if(!touches.size)pinch=null})
    board.addEventListener('wheel',e=>{e.preventDefault();this.scale(e.deltaY<0?.25:-.25,e.clientX,e.clientY)},{passive:false})
    $('undo').onclick=()=>this.undo()
    $('hint').onclick=()=>this.hint()
    $('storage').onclick=()=>this.storage()
    $('cabinet').onclick=()=>showUnit(this)
    $('cancel').onclick=()=>this.cancel()
    $('rotate').onclick=()=>this.turn()
    $('plus').onclick=()=>this.scale(.25)
    $('minus').onclick=()=>this.scale(-.25)
    $('camera').onclick=()=>this.capture()
    $('album').onclick=()=>this.album()
    $('radio').onclick=()=>{this.panel('',true);if(this.sound.track<0)this.sound.channel(0)}
    $('settings').onclick=()=>this.settings()
    $('close').onclick=()=>$('panel').close()
    // A browser may suppress the synthetic click after a quick swipe.
    // Use touchend once on fixed controls, leaving scrollable lists native.
    const tapButton=e=>{
      if(e.touches.length||!e.cancelable)return
      const button=e.target.closest('button'),pt=e.changedTouches[0]
      if(!button?.isConnected||button.disabled||!button.contains(document.elementFromPoint(pt.clientX,pt.clientY)))return
      e.preventDefault()
      button.click()
    }
    for(const row of document.querySelectorAll('#close,.corner,#hintbar,#finish,.home #menuButtons')){
      row.addEventListener('touchend',tapButton,{passive:false})
    }
    $('panel').addEventListener('click',e=>{
      if(e.target!==$('panel'))return
      const r=$('panel').getBoundingClientRect()
      if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)$('panel').close()
    })
    $('panel').addEventListener('close',()=>{
      if(this.home)this.menu(true)
      else board.focus({preventScroll:true})
      if(this.nextAfterClose){this.nextAfterClose=false;this.startNext()}
      this.dirty=true;this.earnedAward()
    })
    $('stay').onclick=()=>{this.stopNext();board.focus({preventScroll:true})}
    $('continue').onclick=()=>this.readyNext?this.load(this.index+1):this.complete()
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden&&this.readyNext)this.hiddenAt=now()
      if(!document.hidden&&this.hiddenAt){
        if(this.readyNext)this.readyNext+=now()-this.hiddenAt
        this.hiddenAt=0
      }
    })
    window.addEventListener('resize',()=>this.fit())
    window.addEventListener('keydown',e=>{
      if($('panel').open||e.metaKey||e.altKey||this.home)return
      const k=e.key.toLowerCase()
      if(e.ctrlKey&&k!=='z')return
      if(e.target.tagName==='BUTTON'&&(k==='enter'||k===' '))return
      if(k==='escape'){
        if(this.held)this.cancel()
        else if(this.state.drawer>=0||this.state.cupboard)closeUnit(this)
        else if(this.zoom>1)this.fit()
        else this.settings()
      }else if(k==='r')this.turn()
      else if(k==='h')this.hint()
      else if(k==='b')this.storage()
      else if(k==='c')showUnit(this)
      else if(k==='d'&&this.level.chest)this.open(this.state.drawer===2?2:this.state.drawer+1)
      else if(k==='z')this.undo()
      else if(k==='+'||k==='=')this.scale(.25)
      else if(k==='-')this.scale(-.25)
      else if(k==='0')this.fit()
      else if(k==='enter'||k===' '){
        if(this.held){
          if(this.suggested&&this.showUntil>now())this.drop(this.suggested)
          else if(!this.drop())this.hint()
        }
        else if(this.mark&&this.showUntil>now())this.clean(this.mark)
        else if(this.walker.busy&&k===' ')this.walker.flush()
        else if(finished(this.level,this.state)&&!this.walker.busy)this.complete()
        else this.hint()
      }else if('123'.includes(k)&&k.length===1){
        const i=Number(k)-1
        if(!this.held)this.take(remaining(this.level,this.state,i)[0])
      }else return
      e.preventDefault()
    })
  }
  capture(){
    this.walker.flush()
    this.photo=true
    const held=this.held
    this.held=null
    paint(this,now())
    const out=document.createElement('canvas'),ctx=out.getContext('2d')
    out.width=W*3;out.height=H*3
    ctx.imageSmoothingEnabled=false
    // Compose against a postcard-sized sky even on a narrow phone.
    const backdrop=document.createElement('canvas')
    sky(backdrop,this.level,false,0,W,H)
    ctx.drawImage(backdrop,0,0,out.width,out.height)
    if(this.level.flip){ctx.translate(out.width,0);ctx.scale(-1,1)}
    ctx.drawImage(this.stage.canvas,0,0,out.width,out.height)
    const a=document.createElement('a')
    a.href=out.toDataURL('image/png')
    a.download='Little Landing - '+this.level.title+'.png';a.click()
    this.held=held;this.photo=false;this.dirty=true
    this.sound.play('click',.82)
    this.event('photo')
    if(!this.held&&!finished(this.level,this.state))this.say('Room photo ready',1600)
  }
  panel(html,radio=false){
    $('panel').classList.remove('wide')
    this.stopNext()
    this.sound.play('click',1.2,.38)
    this.hideTip()
    $('content').innerHTML=html
    $('player').hidden=!radio
    if(!$('panel').open)$('panel').showModal()
    $('panel').scrollTop=$('content').scrollTop=$('player').scrollTop=0
  }
  settings(){openSettings(this)}
  applyBackup(next){
    try{localStorage.setItem(storageKey,JSON.stringify(next))}
    catch{
      $('restoreName').textContent='This browser couldn’t store the save. Your current game is unchanged.'
      return
    }
    this.walker.clear();this.held=null
    this.earned=[];this.save=next
    this.load(next.index,true)
    $('panel').close()
    this.menu(true)
  }
  restart(){
    this.panel('<h2>Restart this room?</h2><p>Restore the original layout. Your other rooms stay as they are.</p><div class="actions"><button id="back" class="label">Cancel</button><button id="confirm" class="label">Restart room</button></div>')
    $('back').onclick=()=>$('panel').close()
    $('confirm').onclick=()=>{
      $('panel').close();this.cancel();this.record();this.state=fresh(this.level,!!this.pet);this.walker=new Walker(this);this.opened.clear();this.update()
    }
  }
  storage(unit=null){
    if(this.held){
      const name=itemFor(this.held.item.id).name
      this.drop({area:'storage',turned:this.held.turned})
      this.say(name+' put aside  ·  Find it in Items',1600)
      return
    }
    this.panel('<h2>Belongings</h2><p>'+(unit?'Pick something for the '+unit.label.toLowerCase()+'.':'Choose anything to move it. While holding an item, tap the box button to put it aside.')+'</p><div id="belongings"></div>')
    const list=$('belongings')
    const groups=[['Put aside',i=>this.state.placed[i.key]?.area==='storage'],['Around the room',i=>this.state.placed[i.key]&&this.state.placed[i.key].area!=='storage'],['Still packed',i=>!this.state.placed[i.key]]]
    for(const [label,fn] of groups){
      const set=this.level.items.filter(fn)
      if(!set.length)continue
      const heading=document.createElement('h3')
      heading.textContent=label+'  ·  '+set.length
      list.append(heading)
      for(const item of set){
        const tile=document.createElement('button'),c=document.createElement('canvas')
        const art=sprite(item.id)
        c.width=60;c.height=48
        c.getContext('2d').drawImage(art.c,Math.floor((60-art.c.width)/2),Math.floor((48-art.c.height)/2))
        const name=itemFor(item.id).name
        tile.append(c,name)
        tile.title=name
        tile.onclick=()=>{
          if(!unit)$('panel').close()
          this.pointer=[250,245]
          this.take(item)
          if(unit)showUnit(this,unit)
        }
        list.append(tile)
      }
    }
  }
  album(){showAlbum(this)}
  complete(){
    this.panel('<h2>All settled in</h2><div id="memory"></div><h3>'+this.level.title+'</h3><p>'+this.level.story+'</p><div class="actions"><button id="resume" class="label">Keep arranging</button><button id="next" class="big" data-icon="next">Next room</button></div>')
    const photo=card(this.level,this.image,this.state,this.pet)
    photo.className='memory';$('memory').append(photo)
    decorate($('content'))
    $('next').onclick=()=>{$('panel').close();this.load(this.index+1)}
    $('resume').onclick=()=>$('panel').close()
  }
}
const game=new Game()
if(DEBUG)window.game=game
game.start().catch(e=>{console.error(e);$('hintbar').textContent='Could not load this room. Refresh to try again.'})
