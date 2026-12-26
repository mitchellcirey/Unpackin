import { Pen, random, ink, dark, oak, walnut, birch, blush, pine, honey, milk, green, blue, cream, white, tint, lilac } from './pixel.js'
import { plant, pot, leaf, ivy, bookRow, lamp, mug, frame, stack } from './props.js'
export function contact(p,x,z,w,d,dir=1){
  for(let i of [8,4,1])p.fade(.12+i*.003,()=>p.top(x-i/3+dir*3,z-i/2+2,0,w+i+2,d+i,'#743850'))
}
export function grain(p,x,z,h,w,d,P=oak,seed=273){
  const a=random(seed)
  for(let i=0;i<Math.floor(w*d/90);i++){
    const x1=x+2+Math.floor(a()*(w-5)),z1=z+2+Math.floor(a()*(d-5))
    p.edge([x1,z1,h],[Math.min(x+w-2,x1+2+Math.floor(a()*10)),z1,h],i%4?P[4]:P[1],1,i%3===0?2:1)
  }
}
function knob(p,x,z,h){
  const [u,v]=p.pt(x,z,h)
  p.oval(u,v+1,3,2,walnut[3])
  p.oval(u-1,v,2,2,honey[1],ink)
  p.dot(u-2,v-1,cream,2,1)
}
export function legs(p,x,z,h,w,d,s=5,P=oak){
  for(const dz of [0,d-s])for(const dx of [0,w-s]){
    p.block(x+dx,z+dz,0,s,s,h,P)
    p.block(x+dx,z+dz,0,s,s,3,walnut)
  }
}
function cushion(p,x,z,h,w,d,P,floral=false){
  p.at(...p.pt(x,z,h),()=>{
    const pts=[2,0,w-4,0,w,3,w-1,d-4,w,d-1,w-4,d-1,5,d,0,d-2,0,d-5,1,5,0,1]
    const shape=(points,a,b=0)=>points.flatMap((v,i)=>i%2?[]:p.pt(v+b,points[i+1]+b,a))
    p.poly(shape(pts,0),P[2],ink)
    p.poly(shape(pts,3),P[1],dark)
    p.poly(shape([2,3,w-4,1,w-2,4,w-3,d-5,w-6,d-2,6,d-3,3,d-6],5),P[0])
    p.path(shape([4,4,7,3,w-5,3,w-4,6],5),P[4],2)
    p.path(shape([5,d-7,9,d-6,w-5,d-8],4),P[4])
    p.path(shape([w-2,4,w-5,7,w-5,10],5),P[1])
    p.path(shape([4,d-4,6,d-8,9,d-10],4),P[1])
    if(floral){
      for(const [x,z] of [[6,6],[w-7,8],[w/2,d-8]])p.flower(...p.pt(x,z,6),P[1],P[3],2)
    }
  })
}
export function bed(p,t,x,z,w=108,d=64){
  const P=t.wall,D=t.cloth
  legs(p,x+2,z+2,13,w-4,d-4,6,walnut)
  p.block(x,z,6,w,d,10,P)
  p.edge([x+2,z+d,12],[x+w-2,z+d,12],P[2])
  p.edge([x+w,z+1,12],[x+w,z+d-1,12],P[3])
  p.block(x,z,12,5,d,42,P)
  for(let k=0;k<d-6;k+=8){
    p.side(x+5,z+2+k,18,7,33,P[2],P[3])
    p.edge([x+5,z+3+k,23],[x+5,z+3+k,49],P[1])
  }
  p.block(x-1,z-1,49,7,d+2,6,birch)
  for(const q of [z,z+d-5]){
    p.block(x-1,q-1,0,7,7,56,P)
    p.oval(...p.pt(x+2,q+2,58),4,4,honey[1],ink)
    p.dot(...p.pt(x+1,q+2,60),cream,2)
  }
  p.block(x+5,z,16,w-6,d,11,milk)
  p.edge([x+6,z+d,20],[x+w-2,z+d,20],milk[2])
  p.block(x+7,z+1,26,w-10,d-2,3,milk,dark)
  for(let j=0;j<2;j++)cushion(p,x+7,z+3+j*(d/2-2),31,22,d/2-3,milk,true)
  cushion(p,x+19,z+d/2-10,35,19,21,t.trim)
  const a=x+33,b=x+w+1,k=z+d+2
  p.block(a,z-1,12,b-a,d+3,18,D)
  for(let i=0;i<b-a-2;i+=8){
    p.edge([a+i+1,k,13],[a+i+1,k,29],D[2])
    p.edge([a+i+2,k,13],[a+i+2,k,29],D[0])
    p.edge([a+i+1,z+1,30],[a+i+1,k-1,30],D[1])
    p.edge([a+i+2,z+1,30],[a+i+2,k-1,30],D[4])
  }
  for(let i=0;i<d;i+=8){
    p.edge([a+1,z+i+1,30],[b-1,z+i+1,30],D[1])
    p.edge([a+1,z+i+2,30],[b-1,z+i+2,30],D[4])
    p.edge([b,z+i+1,13],[b,z+i+1,29],D[3])
    p.edge([b,z+i+2,13],[b,z+i+2,29],D[1])
  }
  for(let i=a+11;i<b-6;i+=16)for(let j=z+5;j<k-2;j+=16){
    p.flower(...p.pt(i+4,j,30),cream,honey[1],2)
  }
  p.block(a-3,z-2,29,11,d+5,4,milk,dark)
  p.front(a-3,k+1,16,11,16,milk[1],dark)
  for(let i=0;i<d-1;i+=5)p.top(a+4,z+i,33,2,3,D[1])
  p.edge([a+5,k+1,18],[a+5,k+1,31],D[1],2)
  p.edge([a+1,z-1,33],[a+1,k,33],white,2)
  // Folded knit throw over the footboard, with a stitched edge and tassels.
  const R=t.trim
  p.block(b-21,z-2,30,18,d+6,3,R,dark)
  p.front(b-21,k+2,8,18,24,R[1],dark)
  for(const j of [0,4,13,16]){
    p.edge([b-20+j,z-1,33],[b-20+j,k+1,33],j===4||j===13?R[2]:cream)
    p.edge([b-20+j,k+2,10],[b-20+j,k+2,31],j===4||j===13?R[2]:cream)
  }
  for(let j=1;j<18;j+=3)p.edge([b-21+j,k+2,9],[b-21+j,k+2,3+j%2],cream,2)
  for(let j=6;j<d;j+=9)p.flower(...p.pt(b-12,z+j,33),cream,R[1])
}

export function nightstand(p,t,x,z){
  const P=t.wall
  legs(p,x+2,z+2,8,30,26,4,P)
  p.block(x+1,z+1,6,32,28,23,P)
  p.side(x+33,z+3,9,24,12,walnut[3],ink)
  p.side(x+33,z+4,9,23,3,blush[2],ink)
  p.side(x+33,z+9,13,18,3,cream,dark)
  p.side(x+33,z+2,21,26,8,P[1],dark)
  knob(p,x+34,z+15,25)
  p.block(x,z,29,34,30,4,birch)
  p.at(...p.pt(x+10,z+11,33),()=>lamp(p,0,0))
}
export function bookcase(p,t,x,z,w=24,d=66,h=80,seed=5){
  const P=t.wall
  p.block(x,z,2,3,d,h,walnut)
  p.side(x+4,z+2,6,d-4,h-6,'#894751',ink)
  for(let i=6;i<d-3;i+=7)p.edge([x+4,z+i,6],[x+4,z+i,h-2],'#763e4b')
  p.block(x,z,0,w,4,h,P)
  p.block(x,z,0,w+1,d+1,5,P)
  for(let i=0;i<3;i++){
    let k=i*25+4
    p.block(x,z,k-2,w,d,4,P)
    if(i===0){
      p.at(...p.pt(x+w-1,z+d-34,k+3),()=>bookRow(p,0,0,5,-1,seed))
      p.at(...p.pt(x+w-10,z+16,k+3),()=>stack(p,0,0,2,1))
    }else if(i===1){
      p.at(...p.pt(x+w-1,z+10,k+2),()=>bookRow(p,0,0,3,-1,seed+2))
    }else{
      p.at(...p.pt(x+w-1,z+d-31,k+2),()=>bookRow(p,0,0,4,-1,seed+4))
    }
  }
  p.block(x,z+d-4,0,w,4,h,P)
  p.front(x+3,z+d,4,w-6,h-9,P[1],P[2])
  p.edge([x+5,z+d,8],[x+5,z+d,h-7],P[0])
  p.block(x-1,z-2,h-2,w+3,d+4,5,birch)
  grain(p,x,z,h+3,w,d)
  const [u,v]=p.pt(x+11,z+d-15,h+3)
  plant(p,u,v,8,0,milk)
  ivy(p,u-6,v-6,32,-1)
  ivy(p,u-2,v-8,22,1,123)
  p.at(...p.pt(x+13,z+12,h+3),()=>frame(p,0,0,oak,1))
}
export function dresser(p,t,x,z,w=78,d=30,N=3){
  const P=t.wall,R=birch,h=8+N*12
  legs(p,x+2,z+2,9,w-4,d-4,5,walnut)
  p.block(x,z,5,w,d,h-5,P)
  p.side(x+w,z+3,9,d-6,h-13,P[2],P[3])
  p.side(x+w,z+5,11,d-10,h-17,P[2],P[1])
  p.front(x+2,z+d,6,w-4,h-7,P[3],ink)
  for(let i=0;i<N;i++){
    const a=h-i*12-12
    p.front(x+3,z+d,a,w-6,11,R[1],ink)
    p.front(x+5,z+d,a+2,w-10,7,P[1],P[2])
    p.edge([x+4,z+d,a+10],[x+w-4,z+d,a+10],R[0])
    p.edge([x+6,z+d,a+3],[x+w-6,z+d,a+3],R[1])
    for(const k of [w*.27,w*.73])knob(p,x+k,z+d,a+6)
  }
  p.block(x-2,z-2,h-1,w+4,d+4,5,birch)
  grain(p,x,z,h+4,w,d)
  p.at(...p.pt(x+10,z+11,h+4),()=>plant(p,0,0,7,1,t.trim))
}
export function pullout(p,t,x,z,w,i,front=false,extension=29){
  const h=40-i*12,P=t.wall
  if(!front){
    p.front(x,z,h-9,w,10,ink)
    p.block(x,z,h-8,w,extension,2,walnut)
    p.top(x+2,z+1,h-6,w-4,extension-2,'#ffe7ae',dark)
    p.block(x,z,h-8,2,extension,9,P)
    p.block(x+w-2,z,h-8,2,extension,9,P)
    p.edge([x+w/2,z,h-6],[x+w/2,z+extension-2,h-6],P[1])
  }else{
    const edge=z+extension+2
    p.block(x,edge-3,h-10,w,3,11,birch)
    p.front(x+3,edge,h-8,w-6,6,P[1],P[2])
    for(const k of [w*.25,w*.75])knob(p,x+k,edge,h-5)
  }
}
export function stool(p,t,x,z){
  legs(p,x+2,z+2,25,22,20,4,t.wall)
  p.block(x,z,21,26,24,4,t.wall)
  cushion(p,x+1,z+1,27,24,22,t.cloth)
  for(const a of [1,21])p.block(x+a,z+21,23,4,4,25,t.wall)
  p.block(x,z+20,42,26,5,8,birch)
  p.front(x+3,z+25,44,20,4,t.wall[1],t.wall[2])
  p.heart(...p.pt(x+13,z+25,46),cream)
}
export function desk(p,t,x,z,w=84,d=31){
  const P=t.wall
  legs(p,x+3,z+2,40,w-6,d-4,5,P)
  p.block(x+1,z+1,29,w-2,d-2,10,P)
  for(const a of [0,1]){
    p.front(x+2+a*(w-4)/2,z+d-1,30,(w-4)/2,8,birch[1],walnut[3])
    knob(p,x+w*(a?.75:.25),z+d,34)
  }
  p.block(x,z,39,w,d,5,birch)
  grain(p,x,z,44,w,d,87)
  const [u,v]=p.pt(x+w-13,z+11,44)
  p.oval(u,v-2,9,3,t.trim[1],ink)
  const a=[u,v-4,u+3,v-22,u+9,v-26,u+5,v-38,u-9,v-40,u-13,v-37]
  p.path(a,ink,3);p.path(a.map(q=>q+1),t.trim[0])
  p.oval(u+10,v-25,3,3,t.trim[1],ink)
  p.poly([u-17,v-39,u-8,v-36,u-8,v-26,u-25,v-32],t.trim[1],ink)
  p.path([u-22,v-33,u-17,v-37,u-15,v-37],t.trim[0],2)
  p.oval(u-17,v-29,4,2,cream,dark)
  p.oval(u-17,v-29,2,1,'#fff78e')
  const [j,k]=p.pt(x+10,z+7,44)
  for(let i=-2;i<=2;i++)p.line(j+i,k-4,j+i*3,k-18+i,[blush[2],pine[2],honey[2],blue[3],walnut[3]][i+2],2)
  pot(p,j,k-1,5,t.cloth,8)
}
export function shelf(p,t,x,h,w=76,d=17){
  for(let i of [6,w-9]){
    p.block(x+i,2,h-12,4,3,11,t.wall)
    p.face([[x+i,4,h-11],[x+i,4,h-3],[x+i,d-3,h-3]],t.wall[1],dark)
  }
  p.block(x,0,h-4,w,d,4,birch)
  p.at(...p.pt(x+12,8,h+1),()=>stack(p,0,0,2))
  const [u,v]=p.pt(x+w-11,8,h)
  plant(p,u,v,6,0,blush,35)
  ivy(p,u+7,v-7,32,1,73)
}
