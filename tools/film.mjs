import {launch,prepare} from './browser.mjs'
import {spawn} from 'node:child_process'
import {existsSync} from 'node:fs'
import {mkdir} from 'node:fs/promises'
import {once} from 'node:events'
const win='C:/Program Files/ShareX/ffmpeg.exe'
const ffmpeg=process.env.FFMPEG||(existsSync(win)?win:'ffmpeg')
const b=await launch()
const out=process.argv[2]||'previews/Little-Landing-gameplay.mp4'
await mkdir('previews',{recursive:true})
const movie=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','15','-i','pipe:0','-an','-vcodec','libx264','-pix_fmt','yuv420p','-preset','veryfast','-crf','16','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit'],windowsHide:true})
const ended=once(movie,'close')
try{
  const url=await prepare(),p=await b.newPage({viewport:{width:1120,height:700}})
  p.on('pageerror',e=>console.error(e.message))
  await p.clock.install({time:new Date('2026-01-01T12:00:00Z')})
  await p.goto(url);await p.waitForFunction(()=>window.game?.ready)
  await p.clock.pauseAt(new Date('2026-01-01T12:00:15Z'))
  await p.evaluate(()=>{
    game.load(0);game.save.profile.name='Hazel';game.save.pet='Bunny'
    game.menu(true)
  })
  const actions={
    38:()=>game.menu(false),
    51:()=>{game.pointer=[237,250];game.take(game.level.items[0])},
    66:()=>{game.pointer=game.stage.project(60,173,31);game.recalculate()},
    75:()=>game.drop(),
    105:()=>{game.pointer=[264,292];game.take(game.level.items[1])},
    120:()=>{game.pointer=game.stage.project(28,117,33);game.recalculate()},
    129:()=>game.drop(),
    161:()=>game.load(2),
    175:()=>game.clean(game.level.mess[0]),
    184:()=>game.clean(game.level.mess[2]),
    194:()=>game.clean(game.level.mess[6]),
    203:()=>game.clean(game.level.mess[3]),
    235:()=>game.menu(true)
  }
  for(let i=0;i<266;i++){
    if(actions[i])await p.evaluate(actions[i])
    await p.clock.runFor(i%3?67:66)
    const shot=await p.screenshot({type:'png'})
    if(!movie.stdin.write(shot))await once(movie.stdin,'drain')
    if(i%60===0)console.log(i,await p.evaluate(()=>[game.walker.pose,game.level.title,document.querySelector('#count').textContent]))
  }
}finally{
  movie.stdin.end()
  await b.close()
}
if((await ended)[0])throw new Error('Cannot encode preview')
console.log('Saved '+out)
