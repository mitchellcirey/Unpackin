import { drawTitle } from './title.js'
import { awards,measure,awardIcon,showAwards } from './awards.js'
import { showFriends,initFriends } from './friends.js'
import { showAlbum,card,modes } from './album.js'
import { storyLength } from './campaign.js'
import { Stage } from './stage.js'
import { chapters,makeLevel } from './levels.js'
import { itemFor,sprite } from './items.js'
import { fresh,remaining,spots,targetAt,surface,progress,chooseDrawer,finished,validate,names } from './rules.js'
import { sky } from './sky.js'
import { W,H } from './room.js'
import { createParts,paint } from './motion.js'
import { messLabel } from './mess.js'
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
    this.save=read()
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
  async start(){
    await Promise.all([this.image.decode(),document.fonts.ready])
    document.body.style.setProperty('--harbor','url("'+ASSETS.window+'")')
    this.controls()
    this.load(this.index,true)
    $('mainMenu').prepend(drawTitle())
    this.menu(true)
    initFriends(this)
    this.ready=true
    if(location.protocol==='https:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
    const tick=t=>{
      if(!document.hidden&&(!$('panel').open||this.dirty)){
        if(this.msgUntil&&t>this.msgUntil){this.msgUntil=0;this.hud()}
        if(this.dirty||t-this.lastFrame>=(this.motion?65:320)){
          paint(this,t)
          this.lastFrame=t;this.dirty=false
          if(this.readyNext&&t>=this.readyNext&&!this.held&&!this.drag&&!$('panel').open&&finished(this.level,this.state)){
            this.load(this.index+1)
          }
        }
      }
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  menu(on){
    this.home=on
    this.readyNext=0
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
    setTimeout(()=>{this.showing=false;prize.hidden=true;this.earnedAward()},2350)
  }
  event(name){
    measure(this,name)
    this.persist()
    this.earnedAward()
  }
  load(i,boot=false){
    this.index=i
    this.level=makeLevel(i)
    const data=this.save.rooms[i]
    this.state=validate(this.level,data)?structuredClone(data):fresh(this.level)
    this.opened=new Set()
    this.history=[]
    this.held=this.hover=this.aim=this.drag=null
    this.showUntil=this.petTill=this.msgUntil=0
    this.readyNext=0
    this.mark=null;this.cleanedAt={};this.finishAt=-10000
    this.dropAt=-10000;this.dropKey=null
    this.parts=createParts(this.level)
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
    try{localStorage.setItem(storageKey,JSON.stringify(this.save))}catch{this.noSave=true}
    this.live?.broadcast()
  }
  update(){
    this.dirty=true
    measure(this);this.earnedAward()
    this.msgUntil=0
    if(!finished(this.level,this.state))this.readyNext=0
    else if(this.save.auto&&this.history.length&&!finished(this.level,this.history.at(-1)))this.readyNext=now()+5000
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
    const {amount:n,total}=progress(this.level,this.state)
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
    const done=finished(this.level,this.state)&&!this.held
    $('finish').hidden=!done
    $('hintbar').hidden=done
    if(this.held){
      const {item}=this.held
      $('hintbar').innerHTML='<b>'+itemFor(item.id).name+'</b> &nbsp; Place anywhere'
    }else $('hintbar').textContent=this.level.mess.some(m=>!this.state.cleared[m.key])?(this.level.boxes.length?'Unpack & clean  ·  Tap or sweep':'Tap or sweep up the mess'):n===0?'Pick a box to unpack':''
    this.hideTip()
    this.dirty=true
  }
  take(item){
    if(!item)return
    this.held={item,turned:this.state.placed[item.key]?.turned||false,prior:this.state.drawer}
    this.mark=null;this.hover=null;this.showUntil=0;this.msgUntil=0
    this.opened.add(item.box)
    this.sound.play(!this.state.placed[item.key]&&!remaining(this.level,this.state,item.box).some(it=>it.k<item.k)&&item.k===0?'open':'unpack',.97+Math.random()*.12)
    this.recalculate()
    this.hud()
  }
  recalculate(){
    const {item,turned}=this.held
    this.options=[]
    this.aim=this.target(...this.pointer)
    this.dirty=true
  }
  turn(){
    if(!this.held)return
    this.held.turned=!this.held.turned
    this.recalculate()
    this.showUntil=0
    this.sound.play('unpack',1.3,.65)
  }
  cancel(){
    if(!this.held)return
    this.state.drawer=this.held.prior
    this.held=this.aim=null;this.showUntil=0;this.msgUntil=0
    this.hud()
  }
  undo(){
    if(this.held)this.cancel()
    else if(this.history.length){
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
    const {item,prior}=this.held
    this.record()
    this.history.at(-1).drawer=prior
    const area=surface(this.level,o)
    if(area.tag==='drawer')this.state.drawer=area.index
    this.state.turns++
    this.state.placed[item.key]={...o,order:this.state.turns}
    if(item.start)this.state.tidied[item.key]=true
    this.dropAt=now();this.dropKey=item.key
    if(finished(this.level,this.state)&&!finished(this.level,this.history.at(-1)))this.finishAt=now()
    this.held=this.hover=this.aim=null;this.showUntil=0
    this.sound.play(itemFor(item.id).material,.94+Math.random()*.1)
    if(item.box>=0&&!this.history.at(-1).placed[item.key]&&!remaining(this.level,this.state,item.box).length)setTimeout(()=>this.sound.play('fold',1.02,.72),180)
    if(o.area==='storage')this.sound.play('fold',.82,.6)
    this.update()
    return true
  }
  clean(m){
    if(!m||this.state.cleared[m.key])return
    this.record()
    this.state.cleared[m.key]=true
    this.state.turns++
    this.cleanedAt[m.key]=now()
    this.mark=null;this.hover=null
    this.sound.play(['coffee','water','paint','paw'].includes(m.kind)?'soft':'unpack',.82+Math.random()*.4,.93)
    if(finished(this.level,this.state))this.finishAt=now()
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
    this.state.drawer=this.state.drawer===i?-1:i
    this.sound.play('fold',this.state.drawer<0?1.16:.82,.7)
    this.update()
  }
  target(u,v){
    return targetAt(this.stage,this.level,this.state,u,v,!!this.held?.turned)
  }
  hint(){
    if(!this.held){
      const item=this.level.items.find(i=>!i.decoration&&(i.start?!this.state.tidied[i.key]:!this.state.placed[i.key]))
      if(!item){
        this.mark=this.level.mess.find(m=>!this.state.cleared[m.key])
        if(!this.mark){this.say('All done!');return}
        this.showUntil=now()+5500
        this.say(messLabel(this.mark.kind)+'  ·  Tap or press Enter',5000)
        this.dirty=true
        return
      }
      this.take(item)
    }
    let tries=0,opt
    while(tries++<2){
      this.options=spots(this.level,this.state,this.held.item,this.held.turned)
      opt=this.options.find(o=>o.candidates.length&&(o.area.tag!=='drawer'||o.area.index===this.state.drawer))
      if(!opt)opt=chooseDrawer(this.level,this.state,this.held.item,this.options)
      if(opt)break
      this.turn()
    }
    if(!opt){
      const n=this.level.items.indexOf(this.held.item)
      this.aim=this.suggested={area:'floor',x:73+(n%6)*21,z:75+Math.floor(n/6)*22,turned:this.held.turned}
      this.showUntil=now()+6000
      this.say('Try the floor  ·  Press Enter to place')
      return
    }
    const f=opt.area
    if(f.tag==='drawer')this.state.drawer=f.index
    this.suggested=opt.nearest(f.x+f.w/2,f.z+f.d/2).point
    this.showUntil=now()+6000
    this.aim=this.suggested
    this.say('Try the '+names[f.tag]+'  ·  Press Enter to place',4000)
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
  local(e){
    const r=this.stage.canvas.getBoundingClientRect()
    return [(e.clientX-r.x)*W/r.width,(e.clientY-r.y)*H/r.height]
  }
  hideTip(){
    $('tip').hidden=true
    $('board').style.cursor=this.held?'grabbing':this.zoom>1?'grab':'default'
  }
  over(e){
    this.pointer=this.local(e)
    const [x,y]=this.pointer
    this.dirty=true
    if(this.held){this.aim=this.target(x,y);return}
    if(e.pointerType==='touch')return
    this.hover=this.stage.hit(x,y)
    const q=this.hover,d=this.drawerAt(x,y)
    const label=q?.kind==='mess'?messLabel(q.m.kind):q?.kind==='item'?itemFor(q.item.id).name:q?.kind==='cat'?'Pet Marmalade':q?.kind==='box'?
      ((this.level.labels||boxNames)[q.i]+'  ·  '+q.left+' left'):q?.kind==='drawer'||d>=0?((q?.kind==='drawer'||d===this.state.drawer)?'Close drawer':'Open drawer'):null
    if(!label){this.hideTip();return}
    const tip=$('tip')
    tip.textContent=label;tip.hidden=false
    tip.style.left=clamp(e.clientX-tip.offsetWidth/2,8,innerWidth-tip.offsetWidth-8)+'px'
    tip.style.top=Math.max(e.clientY-62,6)+'px'
    $('board').style.cursor='pointer'
  }

  controls(){
    $('play').onclick=()=>{this.sound.play('click',.9,.5);this.menu(false)}
    $('home').onclick=()=>this.menu(true)
    $('levels').onclick=()=>this.album()
    $('badges').onclick=()=>showAwards(this)
    $('friends').onclick=()=>showFriends(this)
    const board=$('board')
    board.addEventListener('contextmenu',e=>{e.preventDefault();this.turn()})
    board.addEventListener('pointerdown',e=>{
      if(e.button!==0&&e.button!==1||!e.isPrimary)return
      const [x,y]=this.pointer=this.local(e)
      const hit=this.stage.hit(x,y,e.pointerType==='touch'?4:1)
      let drawer=this.drawerAt(x,y)
      const drag=this.drag={x:e.clientX,y:e.clientY,pan:this.pan.slice(),id:e.pointerId,holding:!!this.held,hit,drawer}
      board.setPointerCapture(e.pointerId)
      if(e.button===1||(!hit&&!this.held&&drawer<0&&this.zoom>1))drag.panning=true
      else if(!this.held){
        if(hit?.kind==='mess'){drag.sweep=true;this.clean(hit.m)}
        else if(hit?.kind==='item')this.take(hit.item)
        else if(hit?.kind==='box')this.take(remaining(this.level,this.state,hit.i)[0])
      }else this.aim=this.target(x,y)
      this.hideTip();this.dirty=true
    })
    board.addEventListener('pointermove',e=>{
      const d=this.drag
      if(d&&e.pointerId!==d.id)return
      if(d){
        const x=e.clientX-d.x,y=e.clientY-d.y
        if(x*x+y*y>42)d.moved=true
        if(d.sweep){
          this.pointer=this.local(e)
          const hit=this.stage.hit(...this.pointer,5)
          if(hit?.kind==='mess')this.clean(hit.m)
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
      const d=this.drag
      if(!d||d.id!==e.pointerId)return
      this.drag=null
      const [u,v]=this.pointer=this.local(e)
      if(d.panning||d.sweep){this.dirty=true;return}
      if(this.held){
        this.aim=this.target(u,v)
        if(!d.holding&&!d.moved)return
        const di=this.drawerAt(u,v)
        if(di>=0&&this.state.drawer<0&&d.holding&&!d.moved&&this.level.byKey[this.aim?.area]?.tag!=='drawer'){
          this.open(di);this.aim=this.target(u,v);return
        }
        if(this.drop())return
        this.say('Choose a spot in the room or use the storage box')
      }else if(d.hit?.kind==='cat'){
        this.event('pet');this.petTill=now()+1400;this.sound.play('soft',1.3,.72)
      }else if(d.hit?.kind==='drawer')this.open(this.state.drawer)
      else if(d.drawer>=0)this.open(d.drawer)
      this.dirty=true
    })
    board.addEventListener('pointerleave',()=>{
      if(!this.drag){this.hover=null;this.hideTip()}
    })
    board.addEventListener('pointercancel',()=>{this.drag=null})
    board.addEventListener('wheel',e=>{e.preventDefault();this.scale(e.deltaY<0?.25:-.25,e.clientX,e.clientY)},{passive:false})
    $('undo').onclick=()=>this.undo()
    $('hint').onclick=()=>this.hint()
    $('storage').onclick=()=>this.storage()
    $('cancel').onclick=()=>this.cancel()
    $('rotate').onclick=()=>this.turn()
    $('plus').onclick=()=>this.scale(.25)
    $('minus').onclick=()=>this.scale(-.25)
    $('camera').onclick=()=>this.capture()
    $('album').onclick=()=>this.album()
    $('radio').onclick=()=>{this.panel('',true);if(this.sound.track<0)this.sound.channel(0)}
    $('settings').onclick=()=>this.settings()
    $('close').onclick=()=>$('panel').close()
    $('panel').addEventListener('click',e=>{
      if(e.target!==$('panel'))return
      const r=$('panel').getBoundingClientRect()
      if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)$('panel').close()
    })
    $('panel').addEventListener('close',()=>{if(this.home)this.menu(true);else board.focus({preventScroll:true});this.dirty=true;this.earnedAward()})
    $('continue').onclick=()=>this.complete()
    window.addEventListener('resize',()=>this.fit())
    window.addEventListener('keydown',e=>{
      if($('panel').open||e.metaKey||e.altKey||this.home)return
      const k=e.key.toLowerCase()
      if(e.ctrlKey&&k!=='z')return
      if(e.target.tagName==='BUTTON'&&(k==='enter'||k===' '))return
      if(k==='escape'){
        if(this.held)this.cancel()
        else if(this.state.drawer>=0)this.open(this.state.drawer)
        else if(this.zoom>1)this.fit()
        else this.settings()
      }else if(k==='r')this.turn()
      else if(k==='h')this.hint()
      else if(k==='b')this.storage()
      else if(k==='d'&&this.level.chest)this.open(this.state.drawer===2?2:this.state.drawer+1)
      else if(k==='z')this.undo()
      else if(k==='+'||k==='=')this.scale(.25)
      else if(k==='-')this.scale(-.25)
      else if(k==='0')this.fit()
      else if(k==='enter'||k===' '){
        if(this.held){if(!this.drop())this.hint()}
        else if(this.mark&&this.showUntil>now)this.clean(this.mark)
        else if(finished(this.level,this.state))this.complete()
        else this.hint()
      }else if('123'.includes(k)&&k.length===1){
        const i=Number(k)-1
        if(!this.held)this.take(remaining(this.level,this.state,i)[0])
      }else return
      e.preventDefault()
    })
  }
  capture(){
    this.photo=true
    const held=this.held
    this.held=null
    paint(this,now())
    const out=document.createElement('canvas'),ctx=out.getContext('2d')
    out.width=W*3;out.height=H*3
    ctx.imageSmoothingEnabled=false
    ctx.drawImage($('sky'),0,0,out.width,out.height)
    ctx.drawImage(this.stage.canvas,0,0,out.width,out.height)
    const a=document.createElement('a')
    a.href=out.toDataURL('image/png')
    a.download='Little Landing - '+this.level.title+'.png';a.click()
    this.held=held;this.photo=false;this.dirty=true
    this.sound.play('click',.82)
    this.event('photo')
  }
  panel(html,radio=false){
    $('panel').classList.remove('wide')
    this.readyNext=0
    this.sound.play('click',1.2,.38)
    this.hideTip()
    $('content').innerHTML=html
    $('player').hidden=!radio
    if(!$('panel').open)$('panel').showModal()
    $('panel').scrollTop=0
  }
  settings(){
    this.panel('<h2>Little Landing</h2><div class="panorama"></div><h3>How to play</h3><p>Click a box, then choose any spot. Dragging works too. Try shelves, the floor or even the walls. Pick anything up again to move it.</p><p>Click a dresser drawer to open it. Put an item aside with the storage box or B. Open it empty-handed to find anything, even hidden items.</p><p>Tap or drag through spills and scraps to clean. Keep other belongings anywhere. R turns an item. Z undoes a move. H offers a hint. Esc cancels.</p><p>Zoom with the wheel, then drag empty space to pan.</p><p><label>Sounds &nbsp; <input id="volume" type="range" min="0" max="100" value="'+Math.round(this.sound.volume*100)+'"></label></p><div class="actions"><button id="motion" class="label"></button><button id="autoNext" class="label"></button><button id="restart" class="label">Restart room</button></div><p>'+(this.noSave?'Progress is temporary in this browser.':'Progress saves in this browser.')+'</p>')
    $('volume').oninput=e=>{this.sound.volume=Number(e.target.value)/100;this.persist()}
    $('volume').onchange=()=>this.sound.play('cup',1)
    const label=()=>$('motion').textContent=this.motion?'Motion on':'Motion off'
    label()
    $('motion').onclick=()=>{this.motion=!this.motion;label();this.persist();this.dirty=true}
    const autoLabel=()=>$('autoNext').textContent=this.save.auto?'Auto next on':'Auto next off'
    autoLabel()
    $('autoNext').onclick=()=>{
      this.save.auto=!this.save.auto;autoLabel();this.persist()
      this.readyNext=this.save.auto&&finished(this.level,this.state)?now()+5000:0
    }
    $('restart').onclick=()=>this.restart()
  }
  restart(){
    this.panel('<h2>Restart this room?</h2><p>Restore the original layout. Your other rooms stay as they are.</p><div class="actions"><button id="back" class="label">Cancel</button><button id="confirm" class="label">Restart room</button></div>')
    $('back').onclick=()=>$('panel').close()
    $('confirm').onclick=()=>{
      $('panel').close();this.cancel();this.record();this.state=fresh(this.level);this.opened.clear();this.update()
    }
  }
  storage(){
    if(this.held){
      const name=itemFor(this.held.item.id).name
      this.drop({area:'storage',turned:this.held.turned})
      this.say(name+' put aside  ·  B to find it',1400)
      return
    }
    this.panel('<h2>Belongings</h2><p>Choose anything to move it. While holding an item, click the box button to store it.</p><div id="belongings"></div>')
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
          $('panel').close()
          this.pointer=[250,245]
          this.take(item)
        }
        list.append(tile)
      }
    }
  }
  album(){showAlbum(this)}
  complete(){
    this.panel('<h2>All settled in</h2><div id="memory"></div><h3>'+this.level.title+'</h3><p>'+this.level.story+'</p><div class="actions"><button id="resume" class="label">Keep arranging</button><button id="next" class="big" data-icon="next">Next room</button></div>')
    const photo=card(this.level,this.image,this.state)
    photo.className='memory';$('memory').append(photo)
    decorate($('content'))
    $('next').onclick=()=>{$('panel').close();this.load(this.index+1)}
    $('resume').onclick=()=>$('panel').close()
  }
}
const game=new Game()
if(DEBUG)window.game=game
game.start().catch(e=>{console.error(e);$('hintbar').textContent='Could not load this room. Refresh to try again.'})
