import {launch,prepare} from './browser.mjs'
import {spawn} from 'node:child_process'
import {existsSync} from 'node:fs'
import {mkdir} from 'node:fs/promises'
import {once} from 'node:events'
const win='C:/Program Files/ShareX/ffmpeg.exe'
const ffmpeg=process.env.FFMPEG||(existsSync(win)?win:'ffmpeg')
const b=await launch()
const out=process.argv[2]||'previews/Little-Landing-gameplay.mp4'
const fps=20,intro=138,total=590+intro
await mkdir('previews',{recursive:true})
await mkdir('.cache',{recursive:true})
const video='.cache/room-film.mp4'
const movie=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-i','pipe:0','-an','-vcodec','libx264','-pix_fmt','yuv420p','-preset','veryfast','-crf','16',video],{stdio:['pipe','ignore','inherit'],windowsHide:true})
const ended=once(movie,'close')
let cues=[]
try{
  const url=await prepare(),p=await b.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  await p.clock.install({time:new Date('2026-01-01T12:00:00Z')})
  await p.goto(url);await p.waitForFunction(()=>window.game?.ready)
  await p.clock.pauseAt(new Date('2026-01-01T12:00:20Z'))
  await p.evaluate(()=>{
    game.save.profile.name='Hazel';game.save.pet='Dog';game.save.intro=false
    game.load(0);game.menu(true)
    // Record the game's own foley events on the same clock as the video.
    const start=performance.now()
    window.cues=[]
    game.sound.play=(name,pitch=1,gain=1)=>{
      if(ASSETS[name])window.cues.push({ms:Math.round(performance.now()-start),name,pitch,gain})
    }
  })
  const actions={
    51:()=>document.getElementById('savePlayer').click(),
    64:()=>{game.pointer=[237,250];game.take(game.level.items[0])},
    84:()=>{game.pointer=game.stage.project(60,173,31);game.recalculate()},
    97:()=>game.drop(),
    149:()=>{game.pointer=game.stage.project(203,161,23);game.take(game.level.items.find(it=>it.id==='mug'))},
    169:()=>{game.pointer=game.stage.project(161,21,44);game.recalculate()},
    180:()=>game.drop(),
    243:()=>game.album(),
    273:()=>document.querySelectorAll('.postcard')[1].click(),
    287:()=>{game.pointer=game.stage.project(115,104,15);game.take(game.level.items[0])},
    314:()=>document.getElementById('cabinet').click(),
    345:()=>document.querySelector('.placeInside').click(),
    399:()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})),
    413:()=>game.load(2),
    427:()=>game.clean(game.level.mess[0]),
    443:()=>game.clean(game.level.mess[2]),
    461:()=>game.clean(game.level.mess[6]),
    482:()=>game.clean(game.level.mess[3]),
    551:()=>game.menu(true)
  }
  for(let i=0;i<total;i++){
    if(i===45)await p.evaluate(()=>{document.getElementById('play').click();document.getElementById('yourName').blur()})
    if(i>=69&&i<=159&&(i-69)%18===0){
      await p.evaluate(index=>document.querySelectorAll('#looks button')[index].click(),(1+(i-69)/18)%6)
    }
    if(i===175)await p.evaluate(()=>document.getElementById('turnLook').click())
    if(actions[i-intro])await p.evaluate(actions[i-intro])
    await p.clock.runFor(1000/fps)
    const shot=await p.screenshot({type:'png'})
    if(!movie.stdin.write(shot))await once(movie.stdin,'drain')
    if(i%100===0||[242,398,550].includes(i-intro))console.log(i,await p.evaluate(()=>[game.walker.pose,game.level.title,document.querySelector('#count').textContent]))
    if(errors.length)throw new Error(errors.join(', '))
  }
  cues=await p.evaluate(()=>window.cues)
}finally{
  movie.stdin.end()
  await b.close()
}
if((await ended)[0])throw new Error('Cannot encode preview')
if(!cues.length)throw new Error('No game sounds in recording')
const args=['-hide_banner','-loglevel','error','-y','-i',video]
const mix=[]
for(const [i,{ms,name,pitch,gain}] of cues.entries()){
  args.push('-i','assets/sounds/'+name+'.mp3')
  mix.push('['+(i+1)+':a]aresample=44100,asetrate='+Math.round(44100*pitch)+',aresample=44100,volume='+(.83*gain).toFixed(3)+',adelay='+ms+':all=1[f'+i+']')
}
mix.push(cues.map((_,i)=>'[f'+i+']').join('')+'amix=inputs='+cues.length+':normalize=0,alimiter=limit=0.94:level=0,apad=whole_dur='+(total/fps)+'[sfx]')
args.push('-filter_complex',mix.join(';'),'-map','0:v','-map','[sfx]','-c:v','copy','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out)
const encoded=spawn(ffmpeg,args,{stdio:['ignore','ignore','inherit'],windowsHide:true})
if((await once(encoded,'close'))[0])throw new Error('Could not mix effects')
console.log('Saved '+out+' with '+cues.length+' in-game effects.')
