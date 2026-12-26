import {launch,prepare} from './browser.mjs'
import assert from 'node:assert/strict'
const b=await launch()
try{
  const url=await prepare()
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors=[]
  p.setDefaultTimeout(6500)
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  const tap=s=>p.locator(s).tap()
  const capture=name=>p.screenshot({path:'.cache/'+name+'.png'})
  await p.goto(url)
  await p.waitForFunction(()=>window.game?.ready)
  await tap('#play');await tap('#savePlayer')
  const cdp=await p.context().newCDPSession(p)
  const touches=async(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
  const pt=async(x,z,h)=>{
    const r=await p.locator('#world canvas').boundingBox()
    return [r.x+(234+x-z)*r.width/500,r.y+(154+(x+z)*.5-h)*r.height/406]
  }
  await touches('touchStart',await pt(136,117,20))
  await touches('touchMove',await pt(82,139,27))
  await touches('touchMove',await pt(64,163,31))
  await p.waitForTimeout(400)
  assert.ok(await p.locator('#magnifier').isVisible())
  await capture('magnifier')
  await touches('touchEnd')
  assert.equal(await p.evaluate(()=>game.state.placed['0-0'].area),'quilts')
  await p.waitForFunction(()=>!game.walker.busy)
  await tap('#hint')
  await capture('phone-hint')
  await tap('#applyHint')
  await p.waitForFunction(()=>!game.walker.busy)
  assert.equal(await p.locator('#count').innerText(),'2 / 16')
  const overlaps=[]
  const sizes=[[320,568],[360,740],[375,667],[390,844],[414,896],[430,932],[540,720],[768,1024],[812,375],[844,390],[667,375],[568,320],[1024,768],[1280,720],[1920,1080]]
  const inspect=async(sel,w,h)=>{
    const found=await p.evaluate(sel=>{
      const rects=[...document.querySelectorAll(sel)].map(el=>[el.id||el.className,el.getBoundingClientRect()]).filter(([,r])=>r.width&&r.height)
      const hits=[]
      for(const [i,[name,r]] of rects.entries()){
        if(r.x< -1||r.right>innerWidth+1||r.y< -1||r.bottom>innerHeight+1)hits.push(name+' clipped')
        for(const [m,s] of rects.slice(i+1)){
          if(Math.min(r.right,s.right)>Math.max(r.x,s.x)+2&&Math.min(r.bottom,s.bottom)>Math.max(r.y,s.y)+2)hits.push(name+' overlaps '+m)
        }
      }
      return hits
    },sel)
    for(const hit of found)overlaps.push(w+'x'+h+' '+hit)
  }
  const main='#mainMenu #logo,#menuButtons>button,#mainMenu .menuRow button,#totals,.north button'
  const ui='.corner button,#status,#hintbar,#continue'
  for(const [w,h] of sizes){
    await p.setViewportSize({width:w,height:h})
    await p.evaluate(()=>{game.motion=false;game.load(0);game.menu(true)})
    await inspect(main,w,h)
    if(w===320||w===844)await capture('home'+w)
    await p.evaluate(()=>{game.menu(false);game.hint()})
    await inspect(ui,w,h)
    if(w===320||w===844||w===768)await capture('play'+w)
    await p.evaluate(()=>{game.cancel();game.load(14)})
    await inspect(ui,w,h)
  }
  console.log('UI collisions',JSON.stringify([...new Set(overlaps)]))
  assert.deepEqual(errors,[])
  assert.deepEqual(overlaps,[])
  console.log('Touch drag and magnification, button hints and '+sizes.length+' screen sizes passed.')
}finally{await b.close()}
