import {launch} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const url=pathToFileURL(resolve(process.argv[2]||'dist/Little Landing.html')).href
const b=await launch()
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 await p.goto(url)
 await p.waitForFunction(()=>document.querySelector('#count').textContent==='0 / 16')
 await p.screenshot({path:'previews/00-title.png'})
 await p.locator('#play').click()
 await p.locator('#panel').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)))
 await p.screenshot({path:'previews/06-character-picker.png'})
 await p.locator('#yourName').fill('Hazel')
 await p.locator('#savePlayer').click()
 assert.equal(await p.locator('#who').textContent(),'Hazel')
 const waitFor=n=>p.waitForFunction(n=>document.querySelector('#count').textContent===n+' / 16',n,{timeout:8000})
 await p.screenshot({path:'previews/01-seaside-bedroom.png'})
 const el=p.locator('#world canvas')
 const r=await el.boundingBox()
 const at=(x,z,h)=>[r.x+(234+x-z)*r.width/500,r.y+(154+(x+z)*.5-h)*r.height/406]
 await p.mouse.move(...at(136,117,15));await p.mouse.down()
 await p.mouse.move(...at(60,170,31),{steps:10})
 await p.mouse.up()
 await waitFor(1)
 await p.mouse.click(...at(194,108,15))
 assert.match(await p.locator('#hintbar').textContent(),/Lilac bra/)
 await p.keyboard.press('d')
 await p.mouse.click(...at(55,45,35))
 await waitFor(2)
 await p.mouse.click(...at(194,108,15))
 await p.mouse.move(...at(83,45,35))
 await p.waitForTimeout(300)
 await p.screenshot({path:'previews/02-dresser.png'})
 await p.mouse.click(...at(83,45,35))
 await waitFor(3)
 await p.reload()
 await p.waitForFunction(()=>document.querySelector('#count').textContent==='3 / 16')
 await p.locator('#play').click()
 await p.locator('#settings').click()
 await p.locator('#motion').click()
 await p.locator('#close').click()
 const key=k=>p.keyboard.press(k)
 for(let j=3;j<16;j++){
   await key('h');await key('Enter')
   assert.equal(await p.locator('#count').textContent(),(j+1)+' / 16','hint playtest at item '+(j+1))
 }
 assert.ok(await p.locator('#continue').isVisible())
 await p.locator('#continue').click()
 assert.ok(await p.locator('#panel').isVisible())
 assert.deepEqual(errors,[])
 console.log('Release passed: actual HTML, direct load, drag, tap, drawer, save/load, 16/16 and completion.')
}finally{await b.close()}
