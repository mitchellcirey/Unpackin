import assert from 'node:assert/strict'
import {launch,prepare} from './browser.mjs'
import {storyLength} from '../src/campaign.js'
import {mkdir} from 'node:fs/promises'
const b=await launch()
const errors=[]
try{
  await mkdir('previews',{recursive:true})
  const url=await prepare()
  const open=async(width,height)=>{
    const p=await b.newPage({viewport:{width,height},hasTouch:width<600})
    p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    await p.goto(url)
    await p.waitForFunction(()=>window.game?.ready)
    return p
  }
  const p=await open(1260,820)
  await p.locator('#play').click()
  await p.locator('#yourName').fill('Poppy')
  await p.locator('#pets button').nth(1).click()
  await p.locator('#savePlayer').click()
  assert.equal(await p.locator('#who').innerText(),'Poppy')
  assert.equal(await p.evaluate(()=>game.pet),'Dog')
  await p.keyboard.press('1')
  await p.waitForFunction(()=>game.walker.pose==='carry',null,{timeout:6000})
  await p.screenshot({path:'.cache/carry.png'})
  await p.keyboard.press('h');await p.keyboard.press('Enter')
  await p.keyboard.press('2');await p.keyboard.press('b')
  await p.waitForFunction(()=>!game.walker.busy,null,{timeout:10000})
  assert.equal(await p.locator('#count').innerText(),'2 / 16')
  await p.keyboard.press('z')
  assert.equal(await p.locator('#count').innerText(),'1 / 16')
  await p.locator('#home').click()
  await p.locator('#profile').click()
  await p.locator('#looks button').nth(2).click()
  await p.locator('#pets button').last().click()
  await p.locator('#savePlayer').click()
  await p.reload()
  await p.waitForFunction(()=>window.game?.ready)
  assert.equal(await p.evaluate(()=>game.save.look),2)
  assert.equal(await p.evaluate(()=>game.save.profile.name),'Poppy')
  assert.equal(await p.evaluate(()=>game.pet),null)
  assert.ok(!await p.evaluate(()=>game.stage.moving.some(o=>o.kind==='cat')))
  await p.locator('#play').click()
  await p.evaluate(()=>{game.motion=false})
  for(let i=0;i<storyLength+3;i++){
    const info=await p.evaluate(i=>{
      game.load(i)
      for(let n=0;n<50&&document.querySelector('#finish').hidden;n++){
        game.hint()
        if(game.held)game.drop()
        else if(game.mark)game.clean(game.mark)
      }
      return [game.level.title,document.getElementById('count').textContent,!document.querySelector('#finish').hidden]
    },i)
    assert.ok(info[2],'Cannot finish '+i+' '+JSON.stringify(info))
  }
  assert.equal(await p.evaluate(()=>game.save.stats.totals.album),storyLength)
  const before=await p.evaluate(()=>JSON.parse(JSON.stringify(game.save.rooms)))
  await p.locator('#settings').click()
  const download=p.waitForEvent('download')
  await p.locator('#exportSave').click()
  const chooser=p.waitForEvent('filechooser')
  await p.locator('#pickSave').click()
  await (await chooser).setFiles(await (await download).path())
  await p.locator('#confirmRestore').click({timeout:8000})
  const after=await p.evaluate(()=>JSON.parse(JSON.stringify(game.save.rooms)))
  assert.deepEqual(Object.keys(after),Object.keys(before))
  for(const key of Object.keys(after))assert.deepEqual(after[key],before[key],'Round trip failed in visit '+key)
  assert.equal(await p.evaluate(()=>game.save.stats.totals.album),storyLength)
  console.log('Save file preserved every item, spill and arrangement in all played rooms.')
  await p.close()
  const m=await open(390,844)
  await m.screenshot({path:'.cache/phone-menu.png'})
  await m.locator('#play').tap()
  await m.screenshot({path:'.cache/phone-player.png'})
  await m.locator('#pets button').nth(2).tap()
  await m.locator('#savePlayer').tap()
  const r=await m.locator('#world canvas').boundingBox()
  const at=(x,z,h)=>[r.x+(234+x-z)*r.width/500,r.y+(154+(x+z)/2-h)*r.height/406]
  await m.touchscreen.tap(...at(136,117,15))
  await m.touchscreen.tap(...at(61,160,31))
  await m.waitForFunction(()=>!game.walker.busy)
  assert.equal(await m.locator('#count').innerText(),'1 / 16')
  await m.screenshot({path:'.cache/phone-game.png'})
  assert.deepEqual(errors,[])
  console.log('Passed naming, pet, no pet, carry, queue, undo, phone touch, all '+storyLength+' rooms and three endless visits.')
}finally{await b.close()}
