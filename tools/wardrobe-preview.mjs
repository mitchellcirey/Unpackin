import {launch,prepare} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
const b=await launch()
try{
  const p=await b.newPage({viewport:{width:1376,height:858},reducedMotion:'reduce'})
  await p.goto(await prepare())
  await p.waitForFunction(()=>window.game?.ready)
  await p.locator('#profile').click()
  await p.evaluate(()=>{
    const picture=document.createElement('section')
    picture.id='lineup'
    const logo=document.createElement('img')
    logo.src=document.getElementById('logo').toDataURL()
    logo.alt='Little Landing'
    const heading=document.createElement('div')
    heading.className='lineTitle'
    heading.append(logo)
    const title=document.createElement('div')
    title.innerHTML='<strong>Choose your look</strong><span>Six characters, six outfits. Mix and match all 36 looks.</span>'
    heading.append(title)
    picture.append(heading)
    for(let i=0;i<6;i++){
      document.querySelectorAll('#looks button')[i].click()
      document.querySelectorAll('#pets button')[[0,4,1,2,3,5][i]].click()
      const c=document.createElement('canvas')
      c.width=174;c.height=104
      const model=document.querySelector('#fittingRoom>canvas')
      c.getContext('2d').drawImage(model,(c.width-model.width)/2,0)
      const label=document.createElement('div')
      label.textContent=document.getElementById('outfitName').textContent
      const card=document.createElement('article')
      card.className='plate'
      card.append(c,label)
      picture.append(card)
    }
    document.getElementById('panel').close()
    document.body.append(picture)
  })
  await p.addStyleTag({content:`
  #mainMenu,.corner,#board{display:none!important}
  #lineup{position:absolute;inset:0;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:122px 1fr 1fr;gap:23px 24px;padding:10px 45px 40px}
  #lineup .lineTitle{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:41px}
  #lineup img{image-rendering:pixelated;width:218px}
  #lineup .lineTitle>div{border-left:3px solid #56364a75;padding:0 0 5px 36px}
  #lineup strong{display:block;font-size:59px;font-weight:400;line-height:1.02;text-shadow:0 3px #fff3d2}
  #lineup span{display:block;font-size:29px;line-height:1.2}
  #lineup article{text-align:center;overflow:hidden;align-self:center;font-size:34px;border-width:4px;border-radius:14px;box-shadow:inset 0 -6px #efa876,0 4px #56364a,0 10px #562b403a}
  #lineup article canvas{width:100%;border-bottom:3px solid var(--ink)}
  #lineup article div{padding:5px 0 11px}
  `})
  await p.waitForFunction(()=>document.querySelector('#lineup img').complete)
  await mkdir('docs',{recursive:true})
  await p.screenshot({path:'docs/wardrobe.png'})
}finally{await b.close()}
