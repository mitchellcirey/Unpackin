import assert from 'node:assert/strict'
import {launch,prepare} from './browser.mjs'
import {readFile} from 'node:fs/promises'
const b=await launch()
try{
 const url=await prepare(),errors=[]
 const open=async(width,height)=>{
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,acceptDownloads:true})
   p.setDefaultTimeout(6500)
   p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
   await p.goto(url);await p.waitForFunction(()=>window.game?.ready)
   return p
 }
 const first=await open(1140,780)
 await first.locator('#levels').tap()
 await first.locator('#more').tap()
 await first.locator('.postcard').nth(3).tap()
 await first.locator('#yourName').fill('Hazel')
 await first.locator('#pets button').nth(2).tap()
 await first.locator('#savePlayer').tap()
 assert.equal(await first.evaluate(()=>game.index),9)
 await first.evaluate(()=>{
   game.motion=false
   game.hint();game.drop()
   game.clean(game.level.mess[0])
   game.event('pet')
 })
 await first.locator('#settings').tap()
 const file=first.waitForEvent('download')
 await first.locator('#exportSave').tap()
 const text=await readFile(await (await file).path(),'utf8')
 assert.ok(!text.includes(await first.evaluate(()=>game.save.profile.id)))
 assert.ok(!text.includes('friends'))
 const old=await first.evaluate(()=>game.state)
 await first.close()
 const p=await open(375,667)
 const own=await p.evaluate(()=>game.save.profile.id)
 const tap=s=>p.locator(s).tap()
 await tap('#settings')
 await p.screenshot({path:'.cache/settings.png'})
 const load=async text=>{
   const chooser=p.waitForEvent('filechooser')
   await tap('#pickSave')
   await (await chooser).setFiles({name:'progress.json',mimeType:'application/json',buffer:Buffer.from(text)})
 }
 await load('{"game":"Other"}')
 await p.waitForFunction(()=>document.querySelector('#saveStatus').textContent.includes('Couldn'))
 await load(text)
 await tap('#cancelRestore')
 assert.equal(await p.evaluate(()=>game.index),0)
 await load(text)
 await tap('#confirmRestore')
 await p.reload();await p.waitForFunction(()=>window.game?.ready)
 assert.equal(await p.evaluate(()=>game.index),9)
 assert.equal(await p.evaluate(()=>game.save.profile.name),'Hazel')
 assert.equal(await p.evaluate(()=>game.save.profile.id),own)
 assert.equal(await p.evaluate(()=>game.pet),'Bunny')
 assert.deepEqual(await p.evaluate(()=>JSON.parse(JSON.stringify(game.state))),old)
 for(const id of ['levels','friends','badges','profile']){
   await tap('#'+id)
   await p.waitForTimeout(350)
   await p.screenshot({path:'.cache/'+id+'-phone.png'})
   await tap('#close')
 }
 assert.deepEqual(errors,[])
 console.log('Desktop save exported and loaded on a phone. Rejected invalid file. Cancel, room, nickname, awards, pet and private device ID passed.')
}finally{await b.close()}
