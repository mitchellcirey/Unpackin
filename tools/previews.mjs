import {launch,testPage} from './browser.mjs'
import {rooms} from '../src/campaign.js'
import {mkdir,writeFile} from 'node:fs/promises'
const b=await launch()
try{
  const p=await testPage(b,1440,900)
  await mkdir('previews',{recursive:true})
  const ids=process.argv.slice(2).map(Number)
  const list=ids.length?ids:rooms.map((_,i)=>i)
  const result=await p.evaluate(list=>{
    const gallery=document.createElement('canvas'),ctx=gallery.getContext('2d')
    const cols=list.length<=2?list.length:3
    gallery.width=cols*500;gallery.height=Math.ceil(list.length/cols)*435
    const stats=[]
    list.forEach((v,k)=>{
      game.load(v)
      const l=game.level
      const x=500*(k%cols),y=435*Math.floor(k/cols)
      const grad=ctx.createLinearGradient(0,y,0,y+435)
      grad.addColorStop(0,l.t.sky[0]);grad.addColorStop(.72,l.t.sky[1]);grad.addColorStop(1,l.t.sky[2])
      ctx.fillStyle=grad;ctx.fillRect(x,y,500,435)
      ctx.drawImage(game.stage.canvas,x,y)
      ctx.fillStyle='#553748';ctx.font='26px Jersey';ctx.textAlign='center'
      ctx.fillText((v+1)+'   '+l.title,x+250,y+420)
      stats.push([l.title,l.items.length,l.mess.length])
    })
    return {img:gallery.toDataURL().split(',')[1],stats}
  },list)
  const file=ids.length?'.cache/rooms.png':'previews/room-tour.png'
  await writeFile(file,Buffer.from(result.img,'base64'))
  console.log('Rendered',result.stats.length,'rooms to',file)
}finally{await b.close()}
