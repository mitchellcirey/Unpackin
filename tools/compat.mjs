import {launch,prepare} from './browser.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {PNG} from 'pngjs'

const b=await launch()
try{
  const url=await prepare()
  const p=await b.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce',acceptDownloads:true})
  p.setDefaultTimeout(9000)
  const errors=[]
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
  // Check the fallback used on older phones and in browsers with WebGL disabled.
  await p.addInitScript(()=>{
    const getContext=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      if(type==='webgl2')return null
      return getContext.call(this,type,...args)
    }
  })
  const tap=s=>p.locator(s).first().tap()
  await p.goto(url);await p.waitForFunction(()=>window.game?.ready)
  assert.ok(await p.evaluate(()=>game.stage.ctx&&!game.motion))
  await tap('#play')
  await p.locator('#yourName').fill('Little Sandpiper')
  await tap('#savePlayer')
  await tap('#hint');await tap('#applyHint')
  assert.equal(await p.locator('#count').textContent(),'1 / 16')
  await p.screenshot({path:'.cache/phone-fallback.png'})
  const photo=async()=>{
    const download=p.waitForEvent('download')
    await tap('#camera')
    const path=await (await download).path()
    const img=PNG.sync.read(await readFile(path))
    assert.deepEqual([img.width,img.height],[1500,1218])
    const colors=new Set()
    for(let i=0;i<img.data.length;i+=64)colors.add(img.data.readUInt32BE(i))
    assert.ok(colors.size>100)
    return img.data
  }
  const portrait=await photo()
  await p.setViewportSize({width:844,height:390})
  await p.waitForTimeout(200)
  assert.ok(portrait.equals(await photo()),'Same postcard across display orientations')
  await tap('#storage')
  await p.locator('#belongings button').last().scrollIntoViewIfNeeded()
  assert.ok(await p.locator('#content').evaluate(el=>el.scrollTop>0))
  assert.ok(await p.locator('#close').evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+12,r.y+12)===el}))
  await tap('#close')
  await tap('#settings')
  await tap('#helpPage')
  await p.locator('#helpDone').scrollIntoViewIfNeeded()
  await p.screenshot({path:'.cache/landscape-guide.png'})
  await tap('#close')
  await tap('#home')
  await p.setViewportSize({width:320,height:568})
  await tap('#badges')
  await p.locator('.ribbon').last().scrollIntoViewIfNeeded()
  await p.screenshot({path:'.cache/awards-bottom.png'})
  await tap('#close')
  await tap('#profile')
  await p.screenshot({path:'.cache/profile-tiny.png'})
  await tap('#close')
  await tap('#levels')
  await p.waitForTimeout(250)
  await p.screenshot({path:'.cache/album-tiny.png'})
  await tap('#close')
  await tap('#play')
  assert.deepEqual(errors,[])
  console.log('Reduced motion, fallback renderer, identical portrait and landscape photos, scrolling and small display menus passed.')
}finally{await b.close()}
