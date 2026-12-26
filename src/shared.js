import { ink, dark, oak, walnut, birch, blush, pine, honey, milk, green, blue, cream, white, tint, lilac, random } from './pixel.js'
import { plant, pot, lamp, ivy, bookRow, stack, mug } from './props.js'
import { windowArt,poster,stringLight,hanging } from './room.js'
import { legs,grain,contact,shelf,stool } from './furniture.js'
import { packs,area } from './layouts.js'

export function plan(title,labels,boxes,loc,areas,paint,extra={}){
  return {title,labels:labels.split('|'),boxes:packs(boxes.map(s=>s.split(' ')),loc),areas:areas.map(a=>Array.isArray(a)?area(...a):a),paint,...extra}
}
export function mat(p,x,z,w,d,P,Q=milk,pattern=0){
  p.fade(.22,()=>p.top(x+3,z+2,0,w,d,ink))
  p.top(x,z,0,w,d,P[1],P[3])
  p.top(x+2,z+2,0,w-4,d-4,P[0],Q[0])
  p.top(x+5,z+5,0,w-10,d-10,P[1],P[2])
  p.top(x+8,z+8,0,w-16,d-16,P[0],Q[0])
  for(let i=0;i<d;i+=3){
    p.edge([x-4,z+i],[x+1,z+i],i%2?Q[0]:Q[1],2)
    p.edge([x+w,z+i],[x+w+4,z+i],i%2?Q[0]:Q[1],2)
  }
  if(pattern===1){
    for(let i=0;i<w-26;i+=16)for(let j=0;j<d-26;j+=16){
      const ax=x+16+i,az=z+16+j
      p.face([[ax-7,az],[ax,az+7],[ax+7,az],[ax,az-7]],(i+j)%32===0?Q[0]:P[1])
    }
  }else{
    for(let i=0;i<w-26;i+=16)for(let j=0;j<d-26;j+=16){
      const [u,v]=p.pt(x+16+i,z+16+j)
      if((i+j)%32===0)p.flower(u,v,Q[0],Q[2],2)
      else p.star(u,v,P[1],3)
    }
  }
}
export function orb(p,x,y,P=pine,r=10){
  p.oval(x,y-r,r,r,P[2],ink)
  p.oval(x-1,y-r-1,r-2,r-2,P[1])
  p.oval(x-r*.36,y-r*1.36,Math.max(1,r/3),Math.max(1,r/4),P[0])
  p.dot(x-r*.46,y-r*1.55,P[4],2)
}
export function pillow(p,x,y,P=milk,style=0){
  p.at(x,y,()=>{
    p.poly([-13,-4,-14,-19,-17,-25,-10,-24,-4,-26,8,-23,15,-24,13,-17,14,-2,11,1,6,0,-12,1],P[2],ink)
    p.round(-13,-23,26,23,P[1],null,4)
    p.round(-12,-23,21,19,P[0],null,4)
    p.path([-14,-23,-10,-19,-5,-19],P[1],2)
    p.path([11,-20,9,-15,10,-8],P[2])
    p.path([-12,-4,-9,-7,-10,-11],P[2])
    p.path([-9,-14,-7,-17,4,-18],P[4])
    if(!style)p.heart(-1,-11,P[3])
    if(style===1)for(const [dx,dy] of [[-7,-13],[4,-16],[0,-8]])p.flower(dx,dy,P[4],P[2],2)
    if(style===2)p.star(0,-12,cream,6)
  })
}
export function roundTable(p,x,z,h,r,Q=birch){
  const [u,v]=p.pt(x,z,h)
  p.fade(.2,()=>p.oval(u,v+h+2,r,r*.5,dark))
  for(const [dx,dy] of [[0,-.35],[-.55,.12],[.55,.12]]){
    p.rect(u+dx*r-3,v+dy*r,7,h,oak[1],ink)
    p.dot(u+dx*r-2,v+dy*r+2,oak[0],2,h-4)
  }
  p.oval(u,v+5,r,r/2,Q[2],ink)
  p.oval(u,v+2,r,r/2,Q[1],Q[3])
  p.oval(u,v,r,r/2,Q[0],ink)
  p.oval(u,v,r-3,r/2-2,Q[0],Q[4])
  for(let i=-1;i<=1;i++)p.line(u-8+i*9,v-2+i*5,u+2+i*9,v+3+i*5,Q[1],1,2)
}
export function tallLight(p,x,z,Q=honey,h=86){
  const [u,v]=p.pt(x,z)
  p.oval(u,v-1,13,5,walnut[2],ink);p.oval(u,v-3,12,4,oak[1],ink)
  p.rect(u-2,v-h+5,5,h-8,walnut[1],ink)
  p.dot(u-1,v-h+9,birch[0],1,h-14)
  for(let i=0;i<6;i++)p.fade(.036,()=>p.oval(u,v-h+9,40-i*4,40-i*4,'#fff9ae'))
  p.line(u+10,v-h,u+10,v-h+34,ink)
  p.oval(u+10,v-h+35,2,3,honey[0],dark)
  p.poly([u-18,v-h+16,u-11,v-h-7,u+11,v-h-7,u+18,v-h+16,u+11,v-h+21,u-10,v-h+21],Q[0],ink)
  p.oval(u,v-h+16,18,6,cream,dark)
  for(let j=-10;j<=10;j+=4)p.line(u+j,v-h-6,u+j*1.65,v-h+16,Q[1],2)
  p.oval(u,v-h-7,11,3,Q[1],ink)
  p.oval(u,v-h-7,7,1,white)
}
export function vase(p,x,y,P=pine){
  p.oval(x,y-2,5,2,P[1],ink)
  p.oval(x,y-9,9,9,P[2],ink)
  p.oval(x-1,y-10,7,7,P[1])
  p.oval(x-4,y-11,2,4,P[0])
  p.rect(x-4,y-24,9,9,P[1],ink)
  p.rect(x-3,y-20,7,7,P[1])
  p.oval(x,y-24,5,2,P[0],ink)
  p.oval(x,y-24,3,1,P[3])
  p.line(x-7,y-7,x+5,y-7,P[4])
}
export function floorPlant(p,x,z,r=14,P=blush,style=0){
  const [u,v]=p.pt(x,z)
  p.fade(.22,()=>p.oval(u+3,v,r*1.3,r*.55,dark))
  plant(p,u,v,r,style,P,14)
  p.flower(u-1,v-r*.55,cream,honey[1],2)
}
export function pennant(p,x1,x2,h,sag=10,flip=false){
  const arr=[blush,pine,honey,lilac,blue]
  const calc=u=>h-sag*Math.sin(Math.PI*(u-x1)/(x2-x1))
  const draw=()=>{
    for(let i=x1;i<x2;i++)
      p.edge([i,0,calc(i)],[i+1,0,calc(i+1)],walnut[3])
    for(let i=x1+2,j=0;i<=x2-11;i+=12,j++){
      const P=arr[j%arr.length]
      p.face([[i,0,calc(i)],[i+10,0,calc(i+10)],[i+5,0,calc(i+5)-13]],P[1],ink)
      p.edge([i+1,0,calc(i)-2],[i+8,0,calc(i+8)-2],P[0])
      if(j%2===1)p.dot(...p.pt(i+4,0,calc(i+4)-5),cream,2)
    }
  }
  if(flip)p.mirror(draw);else draw()
}
export function nightSky(p,x,h,w,d,style=0){
  const r=random(8452)
  const shades=style?['#665e9c','#9180bb','#c98dbc','#fcad9e','#ffd598']:['#476d9b','#789cd1','#97cbe1','#cfe6d4','#fff4ad']
  for(let i=0;i<d;i++)p.edge([x,0,h+d-i],[x+w,0,h+d-i],shades[Math.floor(i*5/d)])
  for(let i=0;i<45;i++){
    const [u,v]=p.pt(x+3+r()*(w-7),0,h+5+r()*(d-10));p.star(u,v,white,r()>.92?2:1)
  }
  const [u,v]=p.pt(x+w*.68,0,h+d*.58)
  p.oval(u,v,d*.18,d*.18,cream)
  for(let i=0;i<w;i++){
    const hh=Math.round((.18+.10*Math.sin(i/6)+.06*Math.cos(i/9))*d)
    p.edge([x+i,0,h],[x+i,0,h+hh],style?'#655178':'#558d9b')
    p.edge([x+i,0,h],[x+i,0,h+hh*.55],style?'#4c456e':'#426d7d')
    if(i%7===1)p.dot(...p.pt(x+i,0,h+hh*.4),honey[0],2,1)
  }
}
