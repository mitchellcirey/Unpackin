import { Pen,cream,ink,honey,blush,pine,blue,white,lilac,green } from './pixel.js'
import { itemFor, sprite,define } from './items.js'
import { finished,progress } from './rules.js'
import { storyLength } from './campaign.js'
function cup(p,x,y,P=honey){
  for(const i of [-1,1]){
    p.oval(x+i*9,y-16,5,6,P[0],ink)
    p.oval(x+i*9,y-16,3,4,P[2],ink)
  }
  p.rect(x-3,y-16,7,14,P[1],ink)
  p.round(x-8,y-5,17,6,P[2],ink)
  p.rect(x-5,y-4,11,2,P[0])
  p.poly([x-10,y-24,x+10,y-24,x+8,y-14,x+3,y-9,x-3,y-9,x-8,y-14],P[1],ink)
  p.rect(x-11,y-26,23,5,P[0],ink)
  p.line(x-6,y-20,x-5,y-14,P[0],2)
  p.star(x+1,y-17,white,4)
}
define('gold','Golden cup',[16,12],'shelf desk','cup',cup)
define('roseCup','Rose cup',[16,12],'shelf desk','cup',(p,x,y)=>cup(p,x,y,blush))
define('mintCup','Mint cup',[16,12],'shelf desk','cup',(p,x,y)=>cup(p,x,y,pine))
export const awards=[
  ['hello','A fresh start','Put down your first item.','bun',a=>a.placed>=1],
  ['friend','Neighbors','Add a friend.','heartCup',a=>a.friends>=1],
  ['cat','Best buddies','Give your pet a pat.','socks',a=>a.pet],
  ['first','Home sweet home','Finish one room.','mintCup',a=>a.finished>=1],
  ['dust','Sparkling','Clean up ten messes.','bowl',a=>a.clean>=10],
  ['photo','Wish you were here','Save a room photo.','photo',a=>a.photo],
  ['sort','Everything fits','Arrange 50 belongings.','books',a=>a.placed>=50],
  ['four','A cozy corner','Finish four rooms.','radio',a=>a.finished>=4],
  ['tidy','New broom','Finish three cleanup rooms.','basil',a=>a.tidied>=3],
  ['twelve','A dozen keys','Finish twelve rooms.','roseCup',a=>a.finished>=12],
  ['tea','Take a breather','Unpack 150 items.','kettle',a=>a.placed>=150],
  ['forever','Wanderer','Finish an Endless room.','pothos',a=>a.endless>0],
  ['thirty','Halfway home','Finish 30 album rooms.','clock',a=>a.album>=30],
  ['five','Expert organizer','Arrange 500 belongings.','trinkets',a=>a.placed>=500],
  ['end','Keeper of the keys','Finish the room album.','gold',a=>a.album>=storyLength],
]
export function measure(g,event){
  const s=g.save,a=s.stats??={rooms:{},won:{}}
  if(event)a[event]=true
  const level=g.level,key=g.index
  const room=a.rooms[key]??={placed:[],clean:[],complete:false}
  const {placed,cleared}=g.state
  room.placed=[...new Set([...room.placed,...Object.keys(placed).filter(k=>level.items.some(i=>i.key===k&&!i.decoration&&(!i.start||g.state.tidied[k])))])]
  room.clean=[...new Set([...room.clean,...Object.keys(cleared)])]
  if(finished(level,g.state)){room.complete=true;room.mode=level.mode}
  const list=Object.entries(a.rooms),totals={placed:0,clean:0,finished:0,tidied:0,album:0,endless:0,friends:(s.friends||[]).length,photo:a.photo,pet:a.pet}
  for(const [id,v] of list){
    totals.placed+=v.placed.length;totals.clean+=v.clean.length
    if(v.complete){
      totals.finished++
      if(v.mode==='clean')totals.tidied++
      if(+id<storyLength)totals.album++
      else totals.endless++
    }
  }
  a.totals=totals
  for(const [key,name,,id,test] of awards){
    if(!a.won[key]&&test(totals)){
      a.won[key]=Date.now()
      g.earned??=[]
      g.earned.push({name,id})
    }
  }
  return a
}
export function awardIcon(id){
  const p=new Pen(48,48,24,39)
  const art=sprite(id)
  p.blit(art.c,-art.ox,-art.oy)
  return p.c
}
export function showAwards(g){
  const {totals,won}=measure(g)
  g.panel('<h2>My awards</h2><p>'+Object.keys(won).length+' of '+awards.length+' earned &nbsp; · &nbsp; '+totals.finished+(totals.finished===1?' room':' rooms')+' &nbsp; · &nbsp; '+totals.placed+(totals.placed===1?' item':' items')+'</p><div id="awards"></div>')
  document.getElementById('panel').classList.add('wide')
  const list=document.getElementById('awards')
  for(const [key,name,description,id] of awards){
    const a=document.createElement('article')
    a.className='ribbon'+(won[key]?' earned':'')
    a.innerHTML='<strong>'+name+'</strong><span>'+description+'</span>'
    a.prepend(awardIcon(id));list.append(a)
  }
}
