import { girl, looks, pets, companion } from './people.js'
import { Pen,ink,blush,cream,white } from './pixel.js'
import { cleanName } from './friends.js'
import { settle } from './support.js'
import { Walker } from './walker.js'

const $=id=>document.getElementById(id)
function icon(art,player=false){
  const p=new Pen(48,42,24,player?58:39)
  if(art)p.blit(art.c,-art.ox,-art.oy)
  else {
    p.oval(0,-18,11,11,cream,ink)
    p.line(-8,-26,7,-11,blush[2],3)
  }
  return p.c
}

export function updateProfile(g){
  const label=document.createElement('span')
  label.textContent=g.save.intro?g.save.profile.name:'Your name & pet'
  const edit=document.createElement('span')
  edit.className='editMark';edit.textContent='›'
  $('profile').replaceChildren(icon(girl(g.save.look||0,0),true),label)
  if(g.pet)$('profile').append(icon(companion(g.pet)))
  $('profile').append(edit)
  $('who').textContent=g.save.profile?.name||'Seashell'
}
export function showProfile(g,play=false,index=g.index){
  const old=g.pet||'No pet'
  let look=g.save.look||0,pet=old
  g.panel('<h2>Your little mover</h2><form id="create"><label for="yourName">Your name is her name</label><input type="text" id="yourName" maxlength="20" autocomplete="off" spellcheck="false" placeholder="Pick a nickname"><div class="choices" id="looks" role="group" aria-label="Character"></div><h3>Who’s coming with you?</h3><div class="choices" id="pets" role="group" aria-label="Pet"></div><div class="actions"><button class="big" id="savePlayer" type="submit">'+(play?'Let’s move in':'Save changes')+'</button></div></form>')
  const name=$('yourName')
  name.value=g.save.profile.name
  const group=(parent,values,title,active,image,choose)=>{
    values.forEach((value,i)=>{
      const b=document.createElement('button')
      b.type='button'
      b.setAttribute('aria-pressed',String(i===active))
      b.setAttribute('aria-label',title(i))
      b.append(image(i))
      if(parent==='pets')b.append(value)
      b.onclick=()=>{
        for(const a of $(parent).children)a.setAttribute('aria-pressed',String(a===b))
        choose(i)
        g.sound.play('click',1.05+i*.05,.35)
      }
      $(parent).append(b)
    })
  }
  group('looks',looks,i=>'Look '+(i+1),look,i=>icon(girl(i,0),true),i=>look=i)
  group('pets',pets,i=>pets[i],pets.indexOf(pet),i=>icon(companion(pets[i])),i=>pet=pets[i])
  $('create').onsubmit=e=>{
    e.preventDefault()
    g.save.profile.name=cleanName(name.value)||'Seashell'
    g.save.look=look;g.save.pet=pet;g.save.intro=true
    if(old!==pet){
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
