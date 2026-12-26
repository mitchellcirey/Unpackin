import { Pen, trim, random, ink, dark, oak, birch, walnut, milk, blush, cream, white, blue, honey, lilac, pine, green } from './pixel.js'
export function leaf(p,x,y,dx,dy,size=2,shade=0){
  const c=['#64ae65','#9acb68','#bdda74','#558f63','#459477','#bed888'][shade%6]
  const xx=x+dx,yy=y+dy
  p.line(x,y,xx,yy,'#335f56')
  p.oval(xx,yy,size,size+1,c,'#35565a')
  p.dot(xx-1,yy-1,'#d5ed8d',Math.max(1,size-1))
  p.dot(xx,yy+size,shade%2?'#659951':'#457e58')
}
export function ivy(p,x,y,len=30,sign=1,seed=21){
  const r=random(seed)
  let last=x
  for(let i=0;i<len;i+=4){
    const next=last+Math.floor(r()*5)-2
    p.line(last,y+i,next,y+i+5,'#485955')
    leaf(p,last,y+i,sign*(2+Math.floor(r()*3)),3,i+8>len?2:3,Math.floor(r()*6))
    last=next;sign*=-1
  }
}
export function pot(p,x,y,r=7,P=blush,h=r+1){
  p.poly([x-r,y-h,x-r+2,y-1,x-r+4,y,x+r-4,y,x+r-2,y-1,x+r,y-h],P[1],ink)
  p.poly([x+r-5,y-1,x+r-4,y-h,x+r-1,y-h,x+r-3,y-1],P[2])
  p.line(x-r+2,y-h,x-r+3,y-2,P[0],r>6?2:1)
  p.round(x-r-1,y-h-3,r*2+3,5,P[1],ink,1)
  p.oval(x,y-h-3,r+1,3,P[0],ink)
  p.oval(x,y-h-3,r-1,1,walnut[3])
  p.dot(x-r+1,y-h-1,P[4],4,1)
}
export function plant(p,x,y,r=7,kind=0,P=blush,seed=55){
  const a=random(seed)
  pot(p,x,y,r,P)
  const b=y-r-4
  if(kind===1){
    for(let i=0;i<7;i++){
      const u=x+Math.floor((a()-.5)*2.3*r),v=b-r*.7-a()*r*1.5
      p.line(x+i%3-1,b,u,v,'#497751')
      leaf(p,u,v+5,i%2?3:-3,-2,2,i)
      p.flower(u-1,v-1,[cream,white,'#ffe885','#ff8c84'][i%4],'#e38b44',2)
    }
  } else if(kind===2){
    for(let i=0;i<11;i++){
      const dx=Math.round(r*(i%2?1:-1)*a()*1.4),dy=Math.round(r*(1.6+a()*1.5))
      const h=b-dy
      p.poly([x-1,b,x+dx-4,h+7,x+dx,h,x+dx+3,h+9,x+2,b],['#6ebd77','#8ec95d','#57966b'][i%3],'#334d49')
      p.line(x,b-1,x+dx,h+3,'#b5d771')
    }
  } else {
    for(let i=0;i<12;i++){
      const dx=Math.cos(2.4*i)*r*(.9+a()*.65),dy=-(1-i/17)*r*(1.25+a()*1.3)+r*.6
      p.line(x,b,x+dx,y+dy-r,'#406755',r>9?2:1)
      leaf(p,x,b,dx,dy,Math.max(2,Math.round(r*(.37+a()*.23))),i+seed)
    }
  }
}
export function bookRow(p,x,y,n=7,dir=-1,seed=2){
  const a=random(seed),ps=[pine,blush,honey,milk,blue,walnut,lilac]
  for(let i=0;i<n;i++){
    const w=Math.floor(a()*3)+4,h=Math.floor(a()*7)+12,P=ps[(seed+i*3)%ps.length]
    const zoff=dir<0?-w:0
    p.at(x+zoff,y+(dir<0?w*.5:0),()=>{
      const lean=i===n-1?dir*3:0,d=dir<0?-1:1
      p.poly([0,0,w,w*d/2,w+lean,w*d/2-h,lean,-h],P[1],ink)
      p.poly([lean,-h,lean-d*5,-h-3,lean-d*5+w,-h-3+w*d/2,lean+w,-h+w*d/2],cream,ink)
      if(i===n-1)p.poly([lean+w,-h+w*d/2,lean-d*5+w,-h-3+w*d/2,w-d*5,-3+w*d/2,w,w*d/2],P[2],ink)
      p.line(lean+1,1-h,1,-2,P[0])
      for(const t of [3,5,h-3])p.line(lean*(h-t)/h+1,t-h,lean*(h-t)/h+w-1,t-h+(w-1)*d/2,i%2?P[3]:cream)
    })
    x+=w*dir;y+=w/2
  }
}
export function lamp(p,x,y,P=honey,on=true){
  if(on){
    for(let j=26;j>0;j-=3)p.fade(.045,()=>p.oval(x,y-19,j,j,'#ffe887'))
  }
  p.oval(x,y-2,8,3,P[2],ink)
  p.oval(x,y-4,7,2,P[0],ink)
  p.rect(x-2,y-19,5,15,P[1],ink)
  p.dot(x-1,y-15,P[4],1,9)
  p.oval(x,y-14,11,4,cream,ink)
  p.line(x+6,y-15,x+6,y-6,dark);p.dot(x+5,y-7,honey[2],3)
  p.poly([x-11,y-14,x-7,y-27,x+7,y-27,x+11,y-14,x+7,y-12,x-6,y-12],on?'#ffdf90':P[0],ink)
  for(let i=-6;i<=6;i+=3)p.line(x+i,y-26,x+i*1.45,y-14,on?'#ffbc64':P[1])
  p.oval(x,y-27,7,2,P[1],ink)
  p.line(x-7,y-14,x+7,y-14,'#fff3ae')
  if(on)p.line(x-6,y-17,x-4,y-24,'#fff4c3',2)
}
export function clock(p,x,y,P=blush){
  for(const s of [-1,1]){
    p.oval(x+s*5,y-15,4,3,P[1],ink);p.dot(x+s*5-1,y-17,P[0],3,1)
    p.line(x+s*3,y-4,x+s*5,y-1,ink,2)
  }
  p.oval(x+2,y-9,8,8,P[2],ink)
  p.oval(x,y-9,8,8,P[0],ink)
  p.oval(x,y-9,6,6,cream,P[2])
  p.path([x-3,y-11,x,y-9,x+2,y-12],ink)
  for(const [i,j] of [[0,4],[0,-4],[4,0],[-4,0]])p.dot(x+i,y-9+j,dark)
  p.dot(x,y-9,P[2])
}
export function mug(p,x,y,P=pine,pattern=0){
  p.oval(x+6,y-7,4,4,P[0],ink)
  p.oval(x+6,y-7,2,2,'#ab7260',P[2])
  p.round(x-7,y-12,14,13,P[1],ink,2)
  p.dot(x+3,y-9,P[2],3,8)
  p.dot(x-5,y-9,P[0],2,8)
  p.oval(x,y-12,7,3,P[0],ink)
  p.oval(x,y-12,5,1,'#91524a')
  p.dot(x-4,y-10,white,5,1)
  if(pattern)p.heart(x-1,y-5,'#e36163')
  else p.flower(x-1,y-5)
}
export function frame(p,x,y,P=walnut,type=0){
  p.poly([x+1,y-13,x+4,y-4,x+8,y-6],P[2],ink)
  p.poly([x-11,y-22,x+8,y-15,x+8,y+1,x-11,y-6],P[1],ink)
  p.poly([x-9,y-19,x+6,y-14,x+6,y-2,x-9,y-7],cream)
  p.poly([x-8,y-18,x+5,y-13,x+5,y-4,x-8,y-8],type?'#e89b7f':'#79c9cf')
  p.oval(x+2,y-11,2,2,'#ffe692')
  p.poly([x-8,y-8,x-8,y-11,x-5,y-14,x+1,y-8,x+3,y-9,x+5,y-7,x+5,y-4],type?'#8a6578':'#4d886a')
  p.line(x-9,y-7,x+6,y-2,white)
}
export function stack(p,x,y,n=3,seed=0){
  const colors=[blush,blue,honey,pine,lilac]
  for(let i=0;i<n;i++)p.at(x+(i%2),y-2,()=>{
    const P=colors[(seed+i*3)%5],w=14-(i%2)*2
    p.block(-w/2,-5,i*4,w,10,4,P)
    p.side(w/2,-4,i*4+1,8,2,cream)
    p.front(-w/2+2,5,i*4+1,2,2,P[4])
    p.top(-3,-2,i*4+4,7,4,P[0]===honey[0]?walnut[1]:P[4])
  })
}
export function cat(p,x,y,frame=0,P=honey){
  p.oval(x,y,19,5,'#6a3f51')
  p.oval(x,y-4,18,9,P[1],ink)
  p.oval(x-2,y-6,15,7,P[0])
  for(let i=-1;i<=1;i++)p.path([x-6+4*i,y-12,x-4+4*i,y-9,x-4+4*i,y-7],P[2],2)
  p.oval(x+4,y-3,9,5,cream)
  const a=[x-12,y-5,x-17,y-4,x-19,y,x-15,y+3,x-7,y+4,x-1,y+3,x+3,y+1-frame]
  p.path(a.map((v,i)=>i%2?v-3:v-3),ink,6)
  p.path(a.map((v,i)=>i%2?v-2:v-2),P[1],4)
  p.dot(x+1,y-1-frame,cream,4,3)
  p.oval(x+11,y,5,2,cream,ink)
  p.oval(x+12,y-8,9,7,P[1],ink)
  for(let i of [4,15]){
    p.poly([x+i,y-10,x+i,y-17,x+i+1,y-17,x+i+6,y-11],P[0],ink)
    p.dot(x+i+1,y-15,'#ff8781',2,3)
  }
  p.oval(x+12,y-6,6,4,cream)
  p.dot(x+11,y-13,P[2],2,4);p.dot(x+14,y-13,P[2],1,3)
  if(frame===2){p.dot(x+7,y-9,ink,2,3);p.dot(x+16,y-9,ink,2,3)}
  else {p.path([x+6,y-8,x+8,y-7,x+10,y-8],ink);p.path([x+14,y-8,x+16,y-7,x+18,y-8],ink)}
  p.dot(x+11,y-6,'#bf5d65',2,1)
  p.dot(x+5,y-6,'#fc9479',2,1);p.dot(x+17,y-6,'#fc9479',2,1)
}
