import {launch,prepare} from './browser.mjs'
import {webkit} from 'playwright'
import {PNG} from 'pngjs'
import jsQR from 'jsqr'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'

// Decode the actual pixels on screen. The second player opens that URL,
// not a copy taken from the sender's game state.
const base='https://mitchellcirey.github.io/Unpackin/'
const b=process.env.TEST_WEBKIT==='1'?await webkit.launch():await launch()
try{
  await mkdir('.cache',{recursive:true})
  const url=process.argv[2]||await prepare()
  const errors=[]
  const open=async link=>{
    const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(12000)
    await p.goto(link)
    await p.locator('#profile canvas').first().waitFor()
    return p
  }
  const sender=await open(url)
  await sender.locator('#friends').tap()
  await sender.locator('#nick').fill('Zoë 雪')
  await sender.locator('#avatar').tap()
  await sender.locator('#showCode').tap()
  const variants=[[320,568],[390,844],[430,932],[568,320],[844,390],[1280,720]]
  let link
  for(const [width,height] of variants){
    await sender.setViewportSize({width,height})
    await sender.waitForTimeout(200)
    const r=await sender.locator('#inviteCode').boundingBox()
    assert.ok(r.y>=0&&r.x>=0&&r.y+r.height<=height&&r.x+r.width<=width,'Code clipped at '+width)
    assert.ok(await sender.locator('#content').evaluate(el=>el.scrollHeight<=el.clientHeight+2&&el.scrollWidth<=el.clientWidth+2),'Clipped controls at '+width)
    const shot=await sender.screenshot({path:'.cache/code-'+width+'.png'})
    const {data,width:w,height:h}=PNG.sync.read(shot)
    const decoded=jsQR(new Uint8ClampedArray(data),w,h)?.data
    assert.ok(decoded?.startsWith(base+'#friend='),'Failed to scan at '+width)
    link??=decoded
    assert.equal(decoded,link)
  }
  await sender.locator('#backToFriends').tap()
  const visit=href=>url.startsWith('https:')?href:url+new URL(href).hash
  const recipient=await open(visit(link))
  const card=recipient.locator('#invite')
  assert.match(await card.innerText(),/Zoë 雪/)
  assert.equal(await recipient.locator('#people .pal').count(),0)
  await card.getByRole('button',{name:'Dismiss'}).tap()
  assert.equal(await recipient.locator('#people .pal').count(),0)
  await recipient.goto(visit(link))
  await card.getByRole('button',{name:'Accept'}).tap()
  assert.match(await recipient.locator('#people').innerText(),/Zoë 雪/)
  await recipient.goto(visit(link))
  await card.getByRole('button',{name:'Update'}).tap()
  assert.equal(await recipient.locator('#people .pal').count(),1)
  await sender.goto(visit(link))
  await sender.getByText('That’s your own invite.').waitFor()
  assert.deepEqual(errors,[])
  console.log('Read the on-screen friend QR code at six sizes. Two players passed accept, dismiss, update and self-invite checks.')
}finally{await b.close()}
