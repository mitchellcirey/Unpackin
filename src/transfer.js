import {upgrade,makeLevel,rooms} from './campaign.js'
import {awards} from './awards.js'
import {validate} from './rules.js'
import {cleanName} from './friends.js'
import {pets,looks,outfits} from './people.js'
const $=id=>document.getElementById(id)

export function backup(s){
  const {rooms,index,endless,albumWidth,look,pet,profile,stats}=s
  return {
    game:'Little Landing',format:1,index,endless,albumWidth,rooms,
    player:{name:profile.name,look:look||0,outfit:s.outfit??look??0,pet:pet||'Cat'},
    stats:{rooms:stats.rooms,won:stats.won,pet:!!stats.pet,photo:!!stats.photo}
  }
}
export function exportSave(g){
  g.walker.flush()
  const blob=new Blob([JSON.stringify(backup(g.save))],{type:'application/json'})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download='Little Landing '+new Date().toISOString().slice(0,10)+'.json'
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
const validNumber=n=>Number.isSafeInteger(n)&&n>=0&&n<1e7
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
function check(value){if(!value)throw new Error('Invalid game save')}

// Rebuild only the supported gameplay fields. Friend lists, invitations,
// peer IDs, device preferences and connection settings never move with a file.
export function restore(text,current){
  const file=JSON.parse(text)
  check(file?.game==='Little Landing'&&file.format===1&&plain(file.rooms))
  check(validNumber(file.index)&&Number.isInteger(file.albumWidth)&&file.albumWidth>=1&&file.albumWidth<=rooms.length)
  check(Object.keys(file.rooms).every(k=>validNumber(+k)&&String(+k)===k))
  check(file.endless===undefined||validNumber(file.endless))
  check(plain(file.stats?.rooms)&&plain(file.stats.won))
  const data=upgrade(file)
  check(plain(data.rooms[data.index]))
  const {name,look,pet,outfit=look}=data.player
  check(Number.isInteger(outfit)&&outfits[outfit])
  check(cleanName(name)&&Number.isInteger(look)&&looks[look]&&pets.includes(pet))
  const next={...current,rooms:{},index:data.index,endless:data.endless,albumWidth:rooms.length,intro:true,look,outfit,pet,
    profile:{...current.profile,name:cleanName(name)},stats:{rooms:{},won:{},photo:data.stats.photo===true,pet:data.stats.pet===true}}
  for(const [k,value] of Object.entries(data.rooms)){
    const l=makeLevel(Number(k))
    check(plain(value)&&plain(value.placed)&&plain(value.cleared)&&plain(value.tidied)&&validate(l,value))
    const s={placed:{},tidied:{},cleared:{},turns:value.turns,drawer:value.drawer,cupboard:null}
    if(l.units.some(u=>u.key===value.cupboard))s.cupboard=value.cupboard
    for(const it of l.items){
      const o=value.placed[it.key]
      if(!o)continue
      check(typeof o.area==='string'&&typeof o.turned==='boolean'&&(!o.order||Number.isSafeInteger(o.order)))
      s.placed[it.key]={area:o.area,turned:o.turned}
      if(o.area!=='storage')Object.assign(s.placed[it.key],{x:o.x,z:o.z})
      if(o.order)s.placed[it.key].order=o.order
      if(value.tidied[it.key]===true)s.tidied[it.key]=true
    }
    for(const m of l.mess)if(value.cleared[m.key]===true)s.cleared[m.key]=true
    next.rooms[k]=s
    const stats=data.stats.rooms[k]
    if(stats){
      check(Array.isArray(stats.placed)&&Array.isArray(stats.clean))
      next.stats.rooms[k]={
        complete:stats.complete===true,mode:l.mode,
        placed:l.items.map(item=>item.key).filter(id=>stats.placed.includes(id)),
        clean:l.mess.map(m=>m.key).filter(id=>stats.clean.includes(id))
      }
    }
  }
  for(const [key] of awards){
    const won=data.stats.won[key]
    if(Number.isSafeInteger(won)&&won>0)next.stats.won[key]=won
  }
  return next
}

export function pickSave(g){
  const input=document.createElement('input')
  input.type='file';input.accept='.json,application/json'
  input.onchange=async()=>{
    const f=input.files[0]
    if(!f)return
    try{
      check(f.size<=6*1024*1024)
      const next=restore(await f.text(),g.save)
      const total=Object.values(next.stats.rooms).filter(r=>r.complete).length
      g.panel('<h2>Load this game?</h2><p id="restoreName"></p><p>This replaces this browser’s room layouts and awards. Your friends and device settings stay here.</p><div class="actions"><button class="label" id="cancelRestore">Cancel</button><button class="label" id="currentSave">Save current game</button><button class="big" id="confirmRestore">Load game</button></div>')
      $('restoreName').textContent=next.profile.name+'  ·  '+total+' completed  ·  '+Object.keys(next.stats.won).length+' awards'
      $('currentSave').onclick=()=>exportSave(g)
      $('cancelRestore').onclick=()=>g.settings()
      $('confirmRestore').onclick=()=>g.applyBackup(next)
    }catch{
      const message=$('saveStatus')
      if(message)message.textContent='Couldn’t read that save. Choose a Little Landing .json file.'
    }
  }
  input.click()
}
