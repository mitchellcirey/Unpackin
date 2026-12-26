import { Pen, random, ink, dark, oak, walnut, birch, blush, pine, honey, milk, green, blue, cream, white, tint, lilac } from './pixel.js'
import { plant, ivy } from './props.js'
export const W=500,H=406,X=234,Y=154,A=244,B=212,T=136
export const themes=[
  {left:'#f9bb94',right:'#ffe0ac',trim:pine,wall:oak,rug:pine,cloth:blush,curtain:milk,light:'#ffedab',sky:['#82cfd3','#f6efc8','#92c7c6']},
  {left:'#99cabb',right:'#e4edc0',trim:oak,wall:birch,rug:blush,cloth:pine,curtain:honey,light:'#fffbb0',sky:['#9fcbb2','#f4edbd','#84bbab']},
  {left:'#b7a0cc',right:'#f6bbbb',trim:blue,wall:walnut,rug:lilac,cloth:honey,curtain:blush,light:'#ffd593',sky:['#8f89bb','#ffcda6','#c09bb6']},
  {left:'#9eb9dc',right:'#e4dbdf',trim:blue,wall:oak,rug:blue,cloth:lilac,curtain:milk,light:'#fff5ef',sky:['#95bbd8','#fff4de','#86acc8']}
]
export function deck(p,t,seed=208,tile=false){
  const a=random(seed)
  for(let k=1;k>=0;k--)p.block(-7,-7,-14-k,A+8+k,B+8+k,14,[walnut[0],k?ink:walnut[1],k?ink:walnut[2]],ink,false)
  for(let j=0;j<2;j++){
    const n=j?A:B
    for(let i=0;i<n;i+=4){
      const [x,y]=j?p.pt(i,B,-5):p.pt(A,i,-5)
      if(i%28===0){p.dot(x,y-2,'#85454a',1,8);p.dot(x+1,y-2,'#ed945e',1,7)}
      if(a()>.5)p.dot(x,y+Math.floor(a()*6),j?'#dc875c':'#a05653',1,2)
    }
    for(let h of [-12,-10,-3]){
      const c=h===-10?oak[2]:walnut[3]
      j?p.edge([0,B,h],[A,B,h],c):p.edge([A,0,h],[A,B,h],c)
    }
  }
  const planks=['#f1ab70','#e89b67','#ffbd7d','#ed9f68','#f6ac70','#ffb977','#f2a06c']
  const D=tile?18:12
  for(let z=0;z<B;z+=D){
    const d=Math.min(B-z,D)
    for(let x=0;x<A;){
      const w=Math.min(A-x,tile?18:(x===0?18+(z/D*22)%56:52+Math.floor(a()*4)*6))
      const c=tile?((x/18+z/18)%2?t.trim[0]:milk[0]):planks[Math.floor(a()*planks.length)]
      p.top(x,z,0,w,d,c,tile?'#b08a79':'#bc7054')
      p.edge([x+1,z+1,0],[x+w-1,z+1,0],tile?white:'#ffd590')
      p.edge([x+1,z+1,0],[x+1,z+d-1,0],tile?cream:'#ffcb89')
      if(!tile){
        for(let i=0;i<4;i++){
          const start=x+Math.floor(a()*(w-4))+1,l=Math.min(x+w-1,start+Math.floor(a()*14)+2)
          const rz=z+Math.floor(a()*(d-4))+2
          p.edge([start,rz,0],[l,rz,0],tint(c,i===1?'#a24f47':'#ffe99c',.35),1,i===0?2:1)
        }
        if(a()>.45)p.dot(...p.pt(x+3,z+3),'#b56848')
      }
      x+=w
    }
  }
  // Diagonal patches of window light with mullion shadows.
  for(const z of [80,121]){
    for(const x of [63,117])p.fade(.23,()=>p.face([[x,z+x*.04,0],[x+48,z+(x+48)*.04,0],[x+48,z+36+(x+48)*.04,0],[x,z+36+x*.04,0]],t.light))
  }
  for(const w of [19,12,6]){
    p.fade(.09,()=>{p.top(0,0,0,w,B,'#793854');p.top(0,0,0,A,w,'#793854')})
  }
  p.edge([0,B,0],[A,B,0],cream)
  p.edge([A,0,0],[A,B,0],birch[0])
}
export function rug(p,x,z,r,P){
  const [u,v]=p.pt(x,z)
  p.at(u,v,()=>{
    p.fade(.2,()=>p.oval(0,2,r+2,r/2+2,dark))
    for(let i=0;i<42;i++){
      let a=i*Math.PI/21,xx=Math.cos(a)*r,yy=Math.sin(a)*r*.5
      p.line(xx,yy,xx*1.065,yy*1.065,walnut[1],4)
      p.line(xx,yy,xx*1.065,yy*1.065,cream,3)
    }
    for(const [d,c] of [[0,dark],[1,P[2]],[3,P[1]],[5,cream],[7,P[0]],[9,P[3]],[11,P[1]],[20,P[0]],[22,cream],[25,P[1]],[27,P[0]]]){
      p.oval(0,0,r-d,(r-d)/2,c)
    }
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,xx=Math.cos(a)*(r-15),yy=Math.sin(a)*(r-15)*.5
      if(i%2)p.poly([xx-4,yy,xx,yy-3,xx+4,yy,xx,yy+3],P[0],P[2])
      else p.flower(xx,yy,cream,honey[1],2)
    }
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      p.oval(23*Math.cos(a),11*Math.sin(a),13,7,cream,P[1])
    }
    p.oval(0,0,15,8,honey[0],P[1])
    p.oval(0,0,11,5,honey[1])
    for(let i=0;i<150;i++){
      const a=i*2.39,d=r*Math.sqrt(i/150)*.94
      p.fade(.3,()=>p.dot(d*Math.cos(a),d*.5*Math.sin(a),i%2?P[2]:cream,2,1))
    }
  })
}
export function wall(p,t,left){
  const n=left?B:A,Q=t.trim,wood=t.wall,bg=left?t.left:t.right
  // The left elevation is drawn as the mirror of the right one.
  const elevation=()=>{
    p.block(-7,-7,0,n+7,7,T,wood,ink)
    p.front(0,0,0,n,T,bg,ink)
    const motif=tint(bg,left?'#a97065':'#d58b68',.35)
    const sun=tint(bg,white,.27)
    for(let j=0;j<n-1;j+=16){
      p.edge([j+1,0,39],[j+1,0,T],tint(bg,white,.17))
      for(let i=0;i<5;i++){
        const x=j+6+(i%2)*8,h=51+i*19
        if(x>=n-3)continue
        const [u,v]=p.pt(x,0,h)
        p.dot(u-1,v-1,motif,2);p.dot(u+1,v-3,sun,2)
        p.line(u,v+2,u,v+4,motif)
        p.dot(u+1,v+2,motif);p.dot(u-2,v+1,motif)
      }
    }
    p.front(0,0,0,n,38,left?Q[2]:Q[1],Q[3])
    for(let i=0;i<n;i+=10){
      const x=Math.min(n-i,10)
      p.front(i,0,6,x,29,left?Q[2]:Q[1],left?Q[3]:Q[2])
      p.edge([i+1,0,6],[i+1,0,35],left?Q[1]:Q[0])
      if(i%20===0)p.dot(...p.pt(i+4,0,9),Q[3])
    }
    p.block(0,0,0,n,3,6,wood,dark)
    p.block(0,0,34,n,3,4,Q,Q[3])
    p.edge([0,3,36],[n,3,36],left?Q[1]:Q[0])
    for(let i of [22,13,7])p.fade(.065,()=>p.front(0,0,0,i,T,'#843350'))
    p.fade(.12,()=>p.front(0,0,T-9,n,9,'#87464f'))
    p.block(-7,-7,T-3,n+9,9,6,wood,ink)
    p.edge([-3,-3,T+3],[n,-3,T+3],wood[4],1,3)
    p.block(n-3,-7,0,6,9,T+3,wood,ink)
    p.edge([n-2,2,1],[n-2,2,T+1],wood[4])
    p.edge([n+3,-3,2],[n+3,-3,T+1],wood[3])
    p.block(n-3,-7,-1,6,10,5,walnut,ink)
  }
  if(left)p.mirror(elevation);else elevation()
}
export function corner(p,t){
  p.block(-3,-3,0,6,6,T,t.wall,dark)
  p.edge([2,3,0],[2,3,T],t.wall[0])
  p.top(-7,-7,T+3,9,9,t.wall[0])
  p.edge([-7,-7,T+3],[-7,2,T+3],ink)
  p.edge([-7,-7,T+3],[2,-7,T+3],ink)
}

export function windowArt(p,t,image,z=90,w=88,b=53,h=65,view=0){
  const trim=milk,C=t.curtain
  p.fade(.22,()=>p.side(0,z-6,b-8,w+16,h+11,dark))
  p.side(0,z-4,b-3,w+8,h+7,trim[1],ink)
  p.side(0,z-2,b-1,w+4,h+4,trim[0],dark)
  p.side(0,z,b,w,h,blue[1],walnut[3])
  const start=[.10,.37,0,.54][view%4],sw=.41
  for(let k=1;k<w;k++){
    const xx=z+w-k,yy=Math.round(xx/2)-b-h+1
    p.g.drawImage(image,Math.round(image.width*(start+sw*k/w)),0,Math.max(1,Math.floor(image.width*sw/w)),image.height,-xx,yy,1,h-1)
  }
  p.fade(view===2?.28:.12,()=>p.side(0,z+1,b+1,w-1,h-2,t.light))
  p.fade(.25,()=>{
    for(const j of [5,11,42,62]){
      const l=j===11?7:2
      p.face([[0,z+j,b+1],[0,z+j+l,b+1],[0,z+j+l+14,b+h-1],[0,z+j+14,b+h-1]],white)
    }
  })
  for(const j of [0,w/2,w]){
    p.side(0,z+j-2,b-1,4,h+2,trim[0],walnut[2])
    p.edge([0,z+j,b],[0,z+j,b+h],white)
  }
  p.side(0,z-2,b+h-22,w+4,3,trim[0],walnut[2])
  p.edge([0,z-1,b+h-20],[0,z+w+2,b+h-20],white)
  p.block(0,z-7,b-5,10,w+14,5,birch)
  for(const j of [0,1]){
    const u=z+(j?w:0),sign=j?-1:1
    const coords=(arr)=>arr.flatMap(([du,dv])=>p.pt(4,u+du*sign,b+dv))
    const cloth=coords([[-9,h+7],[16,h+7],[15,h-7],[12,h-19],[10,36],[3,20],[8,8],[11,-8],[6,-12],[3,-10],[-1,-14],[-5,-11],[-11,-13],[-8,15],[-9,35]])
    p.poly(cloth,C[1],dark)
    for(const k of [-6,0,6,11]){
      const points=coords([[k,h+5],[k,h-6],[k-(k+5)*.28,35],[k*.45-1,19],[k*.78-1,5],[k*.94,-9]])
      p.path(points,C[2],2)
      p.path(points.map((v,i)=>i%2===0?v+2:v),C[0],2)
    }
    p.poly(coords([[-8,23],[4,22],[4,18],[-8,19]]),t.cloth[1],dark)
    const [x,y]=p.pt(4,u+sign,b+20)
    p.dot(x-2,y-2,honey[0],4,3)
    p.line(x,y,x+2,y+7,dark);p.dot(x+1,y+6,honey[1],3,4)
  }
  p.block(2,z-12,b+h+7,3,w+24,3,walnut)
  for(let i of [z-13,z+w+13])p.oval(...p.pt(4,i,b+h+9),3,3,honey[1],dark)
  for(let i=-6;i<w+13;i+=6){
    const [x,y]=p.pt(5,z+i,b+h+8)
    if(i<18||i>w-18)p.line(x,y-1,x,y+5,cream,2)
  }
}
export function mirror(p,x,h=88,P=birch){
  const xx=x,yy=x*.5-h
  // The ellipse is sheared to match the wall rather than facing the viewer.
  for(let u=-28;u<=28;u++){
    const v=yy+.5*u
    for(const [r,c] of [[28,'#bd795e'],[27,ink],[26,P[2]],[24,P[0]],[23,cream],[22,dark],[21,'#96b9cc'],[19,'#c2e0df']]){
      if(Math.abs(u)>r)continue
      const s=Math.round(Math.sqrt(r*r-u*u)*1.22)
      p.dot(xx+u,v-s,c,1,s*2+1)
    }
    if(Math.abs(u)<20){
      const a=Math.round(Math.sqrt(20*20-u*u)*1.2)
      for(let i=-a;i<a;i++){
        const n=i+u*2
        if((n>-11&&n<0)||(n>5&&n<10)||(n>24&&n<27))p.dot(xx+u,v+i,'#e7f1db')
        if(i>a*.72)p.dot(xx+u,v+i,'#9ec6c4')
      }
    }
  }
  p.star(xx-8,yy-17,white,4);p.star(xx-3,yy-11,white,2)
  p.star(xx+13,yy+7,white,3)
}
export function poster(p,x,h,w,d,style=0,reverse=false){
  const draw=()=>{
    p.fade(.26,()=>p.front(x+2,0,h-3,w,d,dark))
    p.front(x,0,h,w,d,oak[1],ink)
    p.front(x+2,0,h+2,w-4,d-4,milk[0],walnut[2])
    let P=[pine,blush,blue,green][style%4]
    p.front(x+4,0,h+4,w-8,d-8,P[0])
    let [u,v]=p.pt(x+w/2,0,h+d/2)
    if(style%2===0){
      p.oval(u+4,v-3,Math.round(w*.16),Math.round(w*.16),cream)
      p.face([[x+4,0,h+5],[x+4,0,h+d*.47],[x+w*.36,0,h+d*.6],[x+w*.54,0,h+d*.35],[x+w*.7,0,h+d*.51],[x+w-4,0,h+d*.4],[x+w-4,0,h+5]],P[2])
      p.front(x+4,0,h+5,w-8,d*.15,P[1])
      p.edge([x+5,0,h+7],[x+w*.6,0,h+7],cream,1,3)
    }else{
      for(let j=-4;j<=4;j+=4){
        p.line(u,v+d*.29,u+j,v-6+j*.6,green[3])
        p.flower(u+j-1,v-7+j*.6,j===0?blush[2]:cream,honey[1],2)
      }
      p.oval(u,v+4,4,5,milk[0],dark)
      p.dot(u-2,v+7,milk[2],5,1)
    }
  }
  reverse?p.mirror(draw):draw()
}
export function stringLight(p,left,from,to,height,sag=14,photos=false) {
  const n=to-from,sg=left?-1:1
  const q=i=>[sg*(from+i),Math.round((from+i)/2-height+Math.sin(i/n*Math.PI)*sag)]
  for(let i=0;i<n;i++)p.line(...q(i),...q(i+1),dark)
  const a=random(from)
  for(let i=4;i<n-1;i+=photos?18:13){
    const [x,y]=q(i)
    if(photos){
      let P=[blush,blue,pine,honey][Math.floor(a()*4)]
      p.poly([x-6,y-2,x+6,y+2,x+6,y+17,x-6,y+12],white,oak[3])
      p.poly([x-5,y,x+5,y+3,x+5,y+13,x-5,y+9],P[0])
      p.oval(x+1,y+5,2,2,cream)
      p.poly([x-5,y+6,x-1,y+5,x+5,y+11,x+5,y+13,x-5,y+9],P[2])
      p.rect(x-1,y-3,3,6,oak[1],dark)
    }else{
      p.dot(x,y,dark,2,4)
      for(const r of [7,5,3])p.fade(.18,()=>p.oval(x,y+4,r,r,'#fff29b'))
      p.oval(x,y+4,2,3,'#fff6a1','#db944b')
      p.dot(x-1,y+3,white,2,3)
    }
  }
}
export function hanging(p,z,h=126,l=29){
  const [x,y]=p.pt(9,z,h)
  p.path([x-8,y+l-6,x,y,x+8,y+l-6],walnut[3])
  p.line(x,y,x,y+l,oak[3])
  p.oval(x,y,2,2,honey[1],ink)
  plant(p,x,y+l+3,8,0,milk,68)
  ivy(p,x-8,y+l-7,26,1);ivy(p,x+6,y+l-8,38,-1)
}
