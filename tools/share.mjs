import {launch,prepare} from './browser.mjs'
import {qrMatrix} from '../src/qr.js'
import {mkdir} from 'node:fs/promises'
import {PNG} from 'pngjs'
import jsQR from 'jsqr'
import assert from 'node:assert/strict'

// This public card always points at the game. Personal invite links never
// go into the published files.
const url='https://mitchellcirey.github.io/Unpackin/'
const b=await launch()
try{
  const p=await b.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'})
  await p.goto(await prepare())
  await p.waitForFunction(()=>window.game?.ready)
  await p.addStyleTag({content:`
    #menuButtons,.corner{display:none!important}
    .home #mainMenu{display:flex;flex-direction:column;align-items:center;justify-content:center;left:20%;top:50%;width:450px}
    #logo{width:447px;height:auto;margin:0;max-height:none}
    #mainMenu p{font-size:37px;text-shadow:0 3px var(--paper);margin:2px 0 12px}
    .home #world{left:69%;width:730px}
    #scan{color:var(--ink);font-size:33px;padding:0 0 9px;overflow:hidden;width:fit-content;margin:auto}
    #scan canvas{margin:0 auto 4px;border-bottom:3px solid var(--ink)}
  `})
  await p.evaluate(()=>{
    const sub=document.createElement('p')
    sub.textContent='Make a home by the sea'
    document.querySelector('#mainMenu').append(sub)
  })
  await mkdir('docs',{recursive:true})
  await p.screenshot({path:'docs/cover.png'})
  await p.evaluate(code=>{
    const menu=document.querySelector('#mainMenu')
    const card=document.createElement('div')
    card.className='plate';card.id='scan'
    const canvas=document.createElement('canvas'),scale=7
    canvas.width=canvas.height=code.length*scale
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#fff'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.fillStyle='#332037'
    code.forEach((row,y)=>row.forEach((on,x)=>{if(on)ctx.fillRect(x*scale,y*scale,scale,scale)}))
    card.append(canvas,'Scan to play')
    menu.querySelector('p').replaceWith(card)
  },qrMatrix(url))
  const bytes=await p.screenshot({path:'docs/phone.png'})
  const {data,width,height}=PNG.sync.read(bytes)
  assert.equal(jsQR(new Uint8ClampedArray(data),width,height)?.data,url)
  console.log('Public phone card scans to '+url)
}finally{await b.close()}
