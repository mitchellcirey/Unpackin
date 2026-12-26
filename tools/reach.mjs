import {launch,testPage} from './browser.mjs'
import {storyLength} from '../src/campaign.js'
import assert from 'node:assert/strict'
const b=await launch()
try{
  const p=await testPage(b,1120,700)
  const result=await p.evaluate(length=>{
    const results={unreachable:[],far:[],walks:0,bad:[],stuck:[]}
    game.sound.volume=0;game.motion=true;game.earnedAward=()=>{}
    game.persist=()=>{}
    for(let i=0;i<length;i++){
      game.load(i)
      const {stage,level:l,walker:w}=game
      for(const e of stage.moving){
        if(!['box','item','mess','cat'].includes(e.kind))continue
        let ok=false
        for(let u=e.u+1;u<e.u+e.p.c.width&&!ok;u+=2)for(let v=e.v+1;v<e.v+e.p.c.height;v+=2)
          if(stage.hit(u,v,0)===e){ok=true;break}
        if(!ok)results.unreachable.push([i,l.title,e.kind,e.i??e.item?.id??e.m?.key])
      }
      let n=0
      while(document.querySelector('#finish').hidden&&n++<40){
        game.hint()
        if(game.held)game.drop()
        else if(game.mark)game.clean(game.mark)
        for(let j=0;j<250&&w.busy;j++){
          const q=w.queue[0]
          const old=q.phase
          w.tick(.064)
          if(q.phase==='reach'&&old!==q.phase){
            const spot=q.picked?q.dest:q.from
            const label=q.mess?q.mess.kind:spot?.area||'box'
            const r=Math.round(Math.hypot(q.target[0]-w.x,q.target[1]-w.z))
            if(r>48)results.far.push([i,label,r])
            if(r>64&&(label==='box'||label==='floor'||q.mess))results.bad.push([i,label,r])
            if(!Number.isFinite(r))results.bad.push([i,'invalid'])
            results.walks++
          }
        }
        if(w.busy){results.stuck.push([i,l.title]);break}
      }
      if(n>=40)results.stuck.push([i,l.title])
    }
    return results
  },storyLength)
  for(const [k,v] of Object.entries(result))console.log(k,Array.isArray(v)?v.length+' '+JSON.stringify(v.slice(0,18)):v)
  assert.deepEqual(result.unreachable,[])
  assert.deepEqual(result.stuck,[])
  assert.deepEqual(result.bad,[])
}finally{await b.close()}
