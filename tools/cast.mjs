import {launch} from './browser.mjs'
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const b=await launch()
try{
 const page=await b.newPage({viewport:{width:1200,height:830}})
 const compiled=await build({stdin:{contents:"import {woman,outfits,looks} from './src/character.js';import {sprite} from './src/items.js';Object.assign(window,{woman,outfits,looks,sprite})",resolveDir:process.cwd()},bundle:true,write:false})
 await mkdir('.cache',{recursive:true})
 await page.setContent('<body style="margin:0;background:#c9e8ce"></body>')
 await page.addScriptTag({content:compiled.outputFiles[0].text})
 const draw=async(col,row,size,filename,options)=>{
   await page.setViewportSize({width:col*size*60,height:row*size*94})
   const r=await page.evaluate(({col,row,size,options})=>{
     const c=document.createElement('canvas'),g=c.getContext('2d')
     c.width=col*60;c.height=row*94;c.style='width:100%;image-rendering:pixelated'
     document.body.replaceChildren(c)
     const stats=[]
     for(let j=0;j<row;j++)for(let i=0;i<col;i++){
       const [dir,back,step,pose]=options[j]
       const s=woman(i,dir,back,step,pose,false,pose==='carry'?{id:'bun',art:sprite('bun')}:null)
       const x=i*60,y=j*94
       g.fillStyle=(i+j)%2?'#c7e4ce':'#ffebc8';g.fillRect(x,y,60,94)
       g.fillStyle='#aa7b77';g.fillRect(x,y+86,60,1)
       g.drawImage(s.c,x+30-s.ox,y+86-s.oy)
       stats.push([s.c.width,s.c.height,s.oy])
     }
     return stats
   },{col,row,size,options})
   console.log(filename,JSON.stringify(r.slice(0,6)))
   await page.screenshot({path:'.cache/'+filename+'.png'})
 }
 await draw(6,1,4,'front',[[0,false,0,'idle']])
 await draw(6,1,4,'side',[[1,false,0,'idle']])
 await draw(6,1,4,'bend',[[-1,false,0,'lift']])
 await draw(6,1,4,'back',[[0,true,0,'idle']])
 await draw(6,6,2,'cast',[[1,false,3,'idle'],[-1,true,5,'idle'],[1,false,2,'carry'],[1,false,0,'lift'],[-1,true,0,'offer'],[0,false,1,'wave']])
 const n=await page.evaluate(()=>{
   let n=0
   for(let i=0;i<looks.length;i++)for(let j=0;j<outfits.length;j++){
     for(const side of [-1,0,1])for(const back of [true,false])for(const pose of ['idle','lift','reach','offer','carry','put','wipe','wave']){
       const s=woman(i,side,back,2,pose,false,null,j)
       if(s.oy>93||s.oy<48||s.ox<0||s.c.width<14||s.c.width>72)throw new Error('Invalid frame '+[i,j,side,back,pose])
       n++
     }
   }
   return n
 })
 assert.equal(n,36*3*2*8)
 console.log('Checked '+n+' pose, orientation and outfit combinations.')
}finally{await b.close()}
