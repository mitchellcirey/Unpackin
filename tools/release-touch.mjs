import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {storyLength} from '../src/campaign.js'
const b=await launch()
try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(8000)
  const target=process.argv[2]||'https://mitchellcirey.github.io/Unpackin/'
  const response=await p.goto(target+'?touch='+Date.now())
  if(target.startsWith('https:'))assert.ok(response.ok())
  await p.waitForFunction(n=>document.getElementById('totals')?.textContent.includes('/ '+n+' rooms'),storyLength)
  const tap=s=>p.locator(s).first().tap()
  await tap('#play')
  await p.locator('#yourName').fill('Oak')
  await p.getByRole('button',{name:'Turtle'}).tap()
  await tap('#savePlayer')
  await tap('#album')
  await p.locator('#grid button').nth(1).tap()
  await tap('#cabinet')
  await tap('#chooseInside')
  await tap('#belongings button')
  await tap('.placeInside')
  await p.waitForFunction(()=>document.getElementById('count').textContent==='1 / 18')
  await tap('#cabinet');await tap('#shutDoor')
  await p.reload()
  await tap('#play')
  await tap('#cabinet')
  assert.ok(await p.getByRole('button',{name:'Take Cherry kettle'}).isVisible())
  await mkdir('.cache',{recursive:true})
  await p.screenshot({path:'.cache/live-pantry.png'})
  console.log('Loaded '+storyLength+' rooms. Confirmed touch and persistence of a closed kitchen cupboard.')
  assert.deepEqual(errors,[])
}finally{await b.close()}
