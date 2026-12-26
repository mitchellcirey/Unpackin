import {launch,testPage} from './browser.mjs'
import assert from 'node:assert/strict'
const b=await launch()
try{
 const page=await testPage(b)
 page.setDefaultTimeout(7000)
 const by=s=>page.locator(s)
 const click=s=>by(s).first().click()
 await click('#settings');await click('#speed');await click('#close')
 const xy=([x,z,h])=>page.evaluate(([x,z,h])=>{
   const [u,v]=game.stage.project(x,z,h),r=game.stage.canvas.getBoundingClientRect()
   return [r.left+u*r.width/500,r.top+v*r.height/406]
 },[x,z,h])
 const goals=[
   ['quilts',66,157],['night',28,121],['work',173,14],['vanity',98,24],['floating',157,9],
   ...Array(6).fill(['drawer']),
   ['work',148,28],['quilts',65,185],['vanity',68,18],['work',188,28],['floating',178,9]
 ]
 for(let i=0;i<goals.length;i++){
   const [area,x,z]=goals[i]
   const info=await page.evaluate(([i,area])=>{
     const item=game.level.items[i],box=game.level.boxes[item.box]
     return {id:item.id,key:item.key,box:[box.x,box.z,box.size[2]/2],h:game.level.byKey[area]?.h}
   },[i,area])
   await page.mouse.click(...await xy(info.box))
   assert.equal(await page.evaluate(()=>game.held?.item.id),info.id)
   if(area==='drawer'){
     await click('#cabinet')
     await page.getByRole('button',{name:'Dresser',exact:true}).click()
     await click('.placeInside')
   }else{
     if(i===15){
       const crowded=await xy([157,9,info.h])
       await page.mouse.click(...crowded)
       assert.ok(await page.evaluate(()=>game.held?.item.id==='radio'))
       assert.match(await by('#hintbar').textContent(),/No space here on the shelf/)
     }
     const dest=await xy([x,z,info.h])
     await page.mouse.move(...dest)
     await page.mouse.click(...dest)
   }
   const placed=await page.evaluate(k=>game.state.placed[k]?.area,info.key)
   assert.ok(placed?.startsWith(area),info.id+' expected '+area+', got '+placed)
   await page.waitForFunction(n=>document.getElementById('count').textContent===n+' / 16',i+1)
   if(i===5){
     await page.reload()
     await page.waitForFunction(()=>window.game?.ready)
     assert.equal(await by('#count').textContent(),'6 / 16')
     await click('#play')
   }
   if(i===10)await page.keyboard.press('Escape')
 }
 await page.mouse.move(1230,155)
 await page.waitForTimeout(550)
 await page.screenshot({path:'.cache/done.png'})
 const details=await page.evaluate(()=>{
   const actors=game.stage.moving
   const hero=actors.find(e=>e.actor),journal=actors.find(e=>e.item?.id==='journal')
   return {hero:hero.order,deskItem:journal.order,position:[game.walker.x,game.walker.z]}
 })
 assert.ok(details.hero>details.deskItem,'Standing between chair and desk '+JSON.stringify(details))
 await click('#continue')
 assert.ok(await page.getByText('All settled in').isVisible())
 await click('#resume')
 await click('#undo')
 assert.equal(await by('#count').textContent(),'15 / 16')
 console.log('All 16 items placed with direct clicks and drawer controls, with a reload mid-room. Completion and undo passed.')
}finally{await b.close()}
