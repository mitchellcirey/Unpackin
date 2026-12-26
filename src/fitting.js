import {Pen,ink,cream,honey,white,blush,milk,oak,walnut,pine,blue,birch,green,lilac} from './pixel.js'
import {woman,companion,looks,outfits} from './people.js'
import {plant,ivy,stack} from './props.js'

const W=356,H=104,center=W/2
let backdrop
function room(image){
  const p=new Pen(W,H)
  p.rect(0,0,W,H,'#b5d9c7')
  for(let x=0;x<W;x+=10)p.rect(x,0,1,75,'#9fc9be')
  for(let x=0;x<W;x+=20)for(let y=0;y<70;y+=17)p.flower(x+(y%2)*10,y,'#e1ebc7','#9bc2ae')
  p.rect(0,69,W,8,oak[2],walnut[3])
  p.rect(0,70,W,2,cream)
  for(let i=0;i<4;i++){
    const y=76+i*8
    p.rect(0,y,W,8,i%2?birch[1]:oak[0])
    p.line(0,y,W,y,oak[2]);p.line(0,y+1,W,y+1,birch[0])
    for(let x=18*(i%3);x<W;x+=46){
      p.line(x,y,x,y+7,oak[2])
      p.line(x+7,y+4,x+19,y+4,i%2?oak[1]:birch[1])
      p.line(x+27,y+5,x+37,y+5,birch[0])
    }
  }
  const a=center-56
  p.rect(a-4,-5,120,65,birch[0],ink)
  p.g.drawImage(image,a,0,112,54)
  p.fade(.26,()=>p.rect(a,0,112,54,cream))
  for(const x of [a+29,a+80]){
    p.rect(x,0,4,55,oak[1],walnut[3]);p.rect(x+1,0,2,54,cream)
  }
  p.rect(a,15,112,3,birch[4],walnut[3])
  p.rect(a-7,54,126,6,birch[1],walnut[3])
  p.line(a-5,55,a+117,55,cream,2)
  for(const i of [-1,1])p.at(center+i*56,0,()=>{
    const drape=()=>{
      p.poly([-5,-3,23,-3,20,10,15,25,8,38,15,60,10,62,6,60,0,63,-7,60],blush[0],blush[3])
      p.path([16,0,12,17,5,38,9,60],blush[1],3)
      p.path([4,0,3,20,1,37,-2,60],blush[4],3)
      p.round(-5,36,16,4,honey[0],ink,1)
      p.flower(7,38,cream,honey[1],2)
    }
    if(i===1)p.mirror(drape);else drape()
  })
  for(const [rx,ry,c] of [[72,12,walnut[2]],[71,11,pine[2]],[69,10,pine[0]],[63,9,cream],[61,8,'#ddba8b'],[56,7,'#ffedb7']])p.oval(center,90,rx,ry,c)
  p.at(center-87,4,()=>{
    p.rect(-13,30,28,44,oak[1],ink)
    for(let j=0;j<3;j++){
      p.round(-11,32+j*13,24,12,j%2?pine[1]:pine[0],pine[3],1)
      p.rect(-9,33+j*13,19,1,pine[4])
      p.oval(1,38+j*13,2,2,honey[0],ink)
    }
    p.rect(-15,27,32,5,birch[1],ink);p.rect(-14,28,30,1,cream)
    plant(p,0,26,7,0,milk)
  })
  p.at(center+89,0,()=>{
    p.line(-18,22,-18,77,ink,3);p.line(-17,23,-17,77,oak[0])
    p.line(19,22,19,77,ink,3);p.line(20,23,20,77,oak[0])
    p.rect(-22,21,47,4,birch[0],ink)
    for(const [j,T] of [lilac,blue,milk,blush].entries())p.at(j*7-12,25+j%2*2,()=>{
      p.path([0,-3,-1,-3,-2,0,0,4,-7,9,7,9,0,4],ink)
      p.poly([-4,7,1,10,5,7,11,11,9,18,6,16,7,37,-5,37,-5,15,-8,17,-10,11],T[1],ink)
      p.path([-4,8,-3,31,0,35,4,35],T[0],2)
    })
    p.rect(-20,71,45,5,oak[0],ink)
  })
  ivy(p,center-109,-4,27,-1)
  ivy(p,center+111,-4,17,1)
  plant(p,center+62,81,9,2,milk)
  stack(p,center-59,81,3)
  return p.c
}

const angles=[[0,false],[1,false],[0,true],[-1,false]]
export function preview(g,root,values){
  const frame=new Pen(W,H)
  backdrop??=room(g.image)
  root.prepend(frame.c)
  let face=0,last='',when=0
  function paint(t){
    const {look,outfit,pet}=values
    const [dir,back]=angles[face]
    const blink=!!(g.motion&&t%3400>3250),petFrame=Number(g.motion&&t%3800>1900)
    const key=[look,outfit,pet,dir,back,blink,petFrame].join('-')
    if(last===key)return
    last=key
    const model=woman(look,dir,back,0,'idle',blink,null,outfit)
    const pal=companion(pet,petFrame)
    frame.blit(backdrop,0,0)
    frame.blit(model.c,center-model.ox-(pal?8:0),92-model.oy)
    if(pal)frame.blit(pal.c,center+27-pal.ox,94-pal.oy)
    frame.c.setAttribute('aria-label',looks[look].name+', '+outfits[outfit].detail+', '+pet)
  }
  function tick(t){
    if(!root.isConnected||!document.getElementById('panel').open)return
    if(t-when>=90){paint(t);when=t}
    requestAnimationFrame(tick)
  }
  paint(0)
  if(g.motion)requestAnimationFrame(tick)
  return {
    change(){paint(performance.now())},
    turn(){face=(face+1)%angles.length;paint(performance.now());g.sound.play('click',1,.25)}
  }
}
