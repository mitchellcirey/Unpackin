import {launch,prepare} from './browser.mjs'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const b=await launch()
try{
  const url=await prepare(),errors=[]
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,acceptDownloads:true})
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  p.setDefaultTimeout(9000)
  const tap=s=>p.locator(s).first().tap()
  await p.goto(url);await p.waitForFunction(()=>window.game?.ready)
  await tap('#play')
  await p.locator('#yourName').fill('Hazel')
  const names=new Set()
  for(let i=0;i<6;i++){
    await p.locator('#looks button').nth(i).tap()
    names.add(await p.locator('#outfitName').textContent())
    if(i===0||i===3)await p.screenshot({path:'.cache/try'+i+'.png'})
  }
  assert.equal(names.size,6)
  const snapshots=new Set()
  for(let j=0;j<4;j++){
    snapshots.add(await p.locator('#fittingRoom>canvas').evaluate(c=>c.toDataURL()))
    await tap('#turnLook')
  }
  assert.equal(snapshots.size,4)
  await tap('#outfitNext')
  assert.equal(await p.locator('#outfitName').textContent(),'Honey knit')
  await tap('#outfitPrev')
  assert.equal(await p.locator('#outfitName').textContent(),'Copper plaid')
  const issues=[]
  for(const [w,h] of [[320,568],[360,740],[375,667],[390,844],[430,932],[568,320],[667,375],[844,390],[768,1024],[1024,768],[1280,720],[1440,900]]){
    await p.setViewportSize({width:w,height:h})
    await p.waitForTimeout(100)
    const metrics=await p.evaluate(()=>{
      const content=document.querySelector('#content')
      const button=document.querySelector('#savePlayer').getBoundingClientRect()
      const preview=document.querySelector('#fittingRoom').getBoundingClientRect()
      const shelf=document.querySelector('#clothing').getBoundingClientRect()
      const names=document.querySelector('#yourName').getBoundingClientRect()
      const portraits=document.querySelector('#looks').getBoundingClientRect()
      return [content.scrollWidth-content.clientWidth,content.scrollHeight-content.clientHeight,Math.ceil(button.bottom-innerHeight),preview.bottom>shelf.top+1,names.right>portraits.left&&names.top>portraits.top]
    })
    if(metrics[0]>2||metrics[1]>5||metrics[2]>0||metrics[3]||metrics[4])issues.push([w,h,metrics])
    await p.screenshot({path:'.cache/look'+w+'.png'})
  }
  console.log('Overflow checks',JSON.stringify(issues))
  await p.setViewportSize({width:390,height:844})
  await p.locator('#looks button').nth(3).tap()
  await tap('#outfitPrev')
  await p.locator('#pets button').nth(1).tap()
  await tap('#savePlayer')
  await p.waitForTimeout(250)
  await p.screenshot({path:'.cache/lookplay.png'})
  const state=()=>p.evaluate(()=>[game.save.profile.name,game.save.look,game.save.outfit,game.pet])
  const current=['Hazel',3,2,'Dog']
  assert.deepEqual(await state(),current)
  await p.reload();await p.waitForFunction(()=>window.game?.ready)
  await tap('#profile')
  assert.equal(await p.locator('#outfitName').textContent(),'Rose dress')
  await tap('#outfitNext');await tap('#close')
  assert.deepEqual(await state(),current)
  await tap('#settings')
  const download=p.waitForEvent('download')
  await tap('#exportSave')
  const data=JSON.parse(await readFile(await (await download).path(),'utf8'))
  assert.equal(data.player.outfit,2)
  const load=async file=>{
    const picker=p.waitForEvent('filechooser')
    await tap('#pickSave')
    await (await picker).setFiles({name:'clothes.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))})
  }
  await load({...data,player:{...data.player,outfit:72}})
  await p.waitForFunction(()=>document.querySelector('#saveStatus').textContent.includes('Couldn'))
  const legacy=structuredClone(data)
  delete legacy.player.outfit
  await load(legacy);await tap('#confirmRestore')
  assert.deepEqual(await state(),['Hazel',3,3,'Dog'])
  await tap('#settings')
  await load(data);await tap('#confirmRestore')
  assert.deepEqual(await state(),current)
  const usage=await p.evaluate(async()=>{
    game.menu(false)
    const start=game.stage.cache.size
    const real=[game.save.look,game.save.outfit]
    for(let j=0;j<156;j++){
      game.save.look=j%6;game.save.outfit=Math.floor(j/6)%6
      game.walker.step=1+Math.floor(j/36)
      game.walker.dir=1
      game.dirty=true
      await new Promise(requestAnimationFrame)
    }
    const count=game.stage.actorFrames.size
    const total=game.stage.cache.size
    ;[game.save.look,game.save.outfit]=real
    game.load(1)
    return {start,count,total,afterChange:game.stage.actorFrames.size}
  })
  console.log('Texture usage',usage)
  assert.equal(usage.count,112)
  assert.ok(usage.total<usage.start+120)
  assert.equal(usage.afterChange,1)
  assert.deepEqual(errors,[])
  assert.deepEqual(issues,[])
  console.log('Six presets, mix and match, rotation, fit at 12 sizes, reload, cancel and new and legacy save formats passed.')
}finally{await b.close()}
