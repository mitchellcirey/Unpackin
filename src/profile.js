import { woman, looks, pets, companion, outfits, age } from './people.js'
import { Pen,ink,blush,cream,white } from './pixel.js'
import { cleanName } from './friends.js'
import { settle } from './support.js'
import { Walker } from './walker.js'
import { preview } from './fitting.js'
import { decorate } from './icons.js'

const $=id=>document.getElementById(id)
function icon(art,player=false){
  const p=player?new Pen(42,46,21,88):new Pen(48,42,24,39)
  if(art)p.blit(art.c,-art.ox,-art.oy)
  else {
    p.oval(0,-18,11,11,cream,ink)
    p.line(-8,-26,7,-11,blush[2],3)
  }
  return p.c
}

export function updateProfile(g){
  const label=document.createElement('span')
  label.textContent=g.save.intro?g.save.profile.name:'Your character'
  const edit=document.createElement('span')
  edit.className='editMark';edit.textContent='›'
  const look=g.save.look||0
  $('profile').replaceChildren(icon(woman(look,0,false,0,'idle',false,null,g.save.outfit??look),true),label)
  if(g.pet)$('profile').append(icon(companion(g.pet)))
  $('profile').append(edit)
  $('who').textContent=g.save.profile?.name||'Seashell'
}
export function showProfile(g,play=false,index=g.index){
  const old=g.pet||'No pet'
  const look=g.save.look||0
  const values={look,outfit:g.save.outfit??look,pet:old}
  g.panel('<h2>Your character</h2><form id="create">'+
    '<div id="mirrorArea">'+
      '<div class="nameLine"><label for="yourName">Your name</label><input type="text" id="yourName" maxlength="20" autocomplete="off" spellcheck="false" placeholder="Pick a nickname"></div>'+
      '<div id="fittingRoom"><span class="ageTag">Age '+age+'</span><button type="button" id="turnLook" data-icon="rotate" aria-label="Turn around" title="Turn around"></button></div>'+
      '<div id="clothing"><button type="button" id="outfitPrev" aria-label="Previous outfit">‹</button><div id="outfitName" aria-live="polite"></div><button type="button" id="outfitNext" aria-label="Next outfit">›</button></div>'+
    '</div><div id="appearance">'+
      '<div class="choices" id="looks" role="group" aria-label="Character"></div><h3>Who’s coming with you?</h3>'+
      '<div class="choices" id="pets" role="group" aria-label="Pet"></div>'+
      '<div class="actions"><button class="big" id="savePlayer" type="submit">'+(play?'Let’s move in':'Save changes')+'</button></div>'+
    '</div></form>')
  decorate($('fittingRoom'))
  const model=preview(g,$('fittingRoom'),values)
  $('turnLook').onclick=()=>model.turn()
  const refresh=()=>{
    const fit=outfits[values.outfit]
    $('outfitName').textContent=fit.name
    $('outfitName').title=fit.detail
    $('outfitName').setAttribute('aria-label',fit.detail)
    model.change()
  }
  const changeOutfit=step=>{
    values.outfit=(values.outfit+outfits.length+step)%outfits.length
    refresh();g.sound.play('soft',1.22,.4)
  }
  $('outfitPrev').onclick=()=>changeOutfit(-1)
  $('outfitNext').onclick=()=>changeOutfit(1)
  refresh()
  const name=$('yourName')
  name.value=g.save.profile.name
  const group=(parent,values,title,active,image,choose)=>{
    values.forEach((value,i)=>{
      const b=document.createElement('button')
      b.type='button'
      b.setAttribute('aria-pressed',String(i===active))
      b.title=title(i)
      b.setAttribute('aria-label',title(i))
      b.append(image(i))
      if(parent==='pets')b.append(value)
      b.onclick=()=>{
        for(const a of $(parent).children)a.setAttribute('aria-pressed',String(a===b))
        choose(i);refresh()
        g.sound.play('click',1.05+i*.05,.35)
      }
      $(parent).append(b)
    })
  }
  group('looks',looks,i=>looks[i].name+' · '+outfits[i].name,look,i=>icon(woman(i,0),true),i=>{values.look=i;values.outfit=i})
  group('pets',pets,i=>pets[i],pets.indexOf(old),i=>icon(companion(pets[i])),i=>values.pet=pets[i])
  $('create').onsubmit=e=>{
    e.preventDefault()
    g.save.profile.name=cleanName(name.value)||'Seashell'
    g.save.look=values.look;g.save.outfit=values.outfit;g.save.pet=values.pet;g.save.intro=true
    if(old!==values.pet){
      g.cancel()
      g.walker.flush()
      g.state=settle(g.level,g.state,!!g.pet)
      g.history=g.history.map(state=>settle(g.level,state,!!g.pet))
      g.walker=new Walker(g)
    }
    updateProfile(g)
    g.persist()
    $('panel').close()
    g.hud()
    if(play)g.play(index)
    g.greeting=performance.now()+3500
  }
  if(play&&!matchMedia('(pointer:coarse)').matches)name.select()
}
