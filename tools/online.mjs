import {launch} from './browser.mjs'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const base=process.argv[2]||'https://mitchellcirey.github.io/Unpackin/'
const b=await launch()
try{
  await mkdir('.cache',{recursive:true})
  const errors=[]
  const open=async(width,height)=>{
    const ctx=await b.newContext({viewport:{width,height},permissions:['clipboard-read','clipboard-write']})
    const p=await ctx.newPage()
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    const res=await p.goto(base+'?test='+Date.now(),{waitUntil:'domcontentloaded'})
    console.log(res.status(),await p.title())
    assert.equal(res.status(),200)
    await p.waitForFunction(()=>document.getElementById('totals')?.textContent.includes('rooms'))
    return p
  }
  const p=await open(1440,900)
  await p.screenshot({path:'.cache/live.png'})
  console.log('Signed-out game loads',await p.locator('#totals').innerText())
  await p.locator('#play').click()
  if(await p.locator('#savePlayer').isVisible())await p.locator('#savePlayer').click()
  await p.keyboard.press('1')
  await p.keyboard.press('b')
  await p.waitForFunction(()=>document.getElementById('count').textContent==='1 / 16')
  await p.waitForTimeout(1700)
  console.log('Offline app registration:',await p.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())))
  await p.context().setOffline(true)
  await p.goto(base)
  await p.waitForFunction(()=>document.getElementById('count').textContent==='1 / 16')
  console.log('Offline load and save verified.')
  await p.context().setOffline(false)
  await p.locator('#levels').click()
  await p.locator('#grid canvas').first().waitFor()
  await p.screenshot({path:'.cache/live-album.png'})
  await p.locator('#grid .postcard').nth(2).click()
  await p.screenshot({path:'.cache/live-room3.png'})
  await p.locator('#home').click()
  const mobile=await open(390,844)
  await mobile.screenshot({path:'.cache/live-mobile.png'})
  for(const [tab,nick] of [[p,'Seal'],[mobile,'Otter']]){
    await tab.locator('#friends').click()
    await tab.locator('#nick').fill(nick)
    await tab.locator('#nick').blur()
  }
  await p.bringToFront()
  await p.locator('#copyInvite').click()
  await p.waitForFunction(()=>document.getElementById('friendNote').textContent.includes('copied'),null,{timeout:4000})
  const link=await p.evaluate(()=>navigator.clipboard.readText())
  assert.ok(link.startsWith(base+'#friend='))
  await mobile.bringToFront()
  await mobile.goto(link)
  await mobile.locator('#invite button').first().click()
  assert.match(await mobile.locator('#people').innerText(),/Seal/)
  await mobile.screenshot({path:'.cache/live-friends.png'})
  console.log('Offline-friendly invite verified')
  if(!process.env.SKIP_SYNC){
    await p.locator('#toggleLive').click()
    await p.getByText('Online · sharing progress').waitFor({timeout:12000})
    await mobile.locator('#toggleLive').click()
    await mobile.getByText('Online · sharing progress').waitFor({timeout:12000})
    await p.getByText('Would like to add you').waitFor({timeout:18000})
    await p.locator('#people').getByText('Accept').click()
    await mobile.locator('.pal.online').waitFor({timeout:10000})
    await p.locator('.pal.online').waitFor({timeout:10000})
    await mobile.locator('#nick').fill('Sea Otter')
    await mobile.locator('#nick').blur()
    await p.locator('#people').getByText('Sea Otter').waitFor({timeout:5000})
    console.log('Mutual live friend pairing and progress card updates passed.')
    await p.screenshot({path:'.cache/paired.png'})
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
