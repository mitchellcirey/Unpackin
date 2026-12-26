import {Pen,random,tint,cream,white,dark} from './pixel.js'
const wrap=(x,n)=>(x%n+n)%n
function cloud(s,mid,r){
  const p=new Pen(s*8,s*4,4*s,2*s),col=tint(mid,white,.57)
  p.g.save()
  p.g.beginPath()
  p.g.rect(-s*4,-2*s,8*s,2*s+4)
  p.g.clip()
  p.fade(.72,()=>{
    const parts=[]
    for(let j=-3;j<4;j++){
      const x=s*.55*j,d=(1.4-Math.abs(j)*.23)*(.75+r()*.46)*s
      parts.push([x,d]);p.oval(x,0,d,d*.65,col)
    }
    p.rect(-s*2.3,-2,s*4.65,4,col)
    for(const [x,d] of parts)p.oval(x,1,d,d*.5,mid)
    p.rect(-s*1.9,0,s*3.85,3,mid)
  })
  p.g.restore()
  p.fade(.6,()=>{
    for(let i=1;i<5;i++)p.dot(-s*(r()+1.6),3*i,col,7+r()*s,1)
  })
  return p
}
// Paint the expensive gradients, islands, shadows and clouds once per size
// and palette. The moving layers share the same small backing canvas.
function bake(w,h,home,palette){
  const [top,mid,sea]=palette,r=random(9)
  const horizon=Math.floor(h*.72),base=new Pen(w,h)
  for(let i=0;i<h;i++)base.rect(0,i,w,1,i<horizon?tint(top,mid,Math.floor(24*i/horizon)/24):tint(mid,sea,.58+.42*(i-horizon)/(h-horizon)))
  const clouds=[[.006,.29,28],[.989,.38,34],[.15,.46,10],[.85,.17,9],[.15,.67,18],[.9,.68,28],[.03,.63,18]].map(([x,y,s])=>({x:x*w,y:y*h,s,p:cloud(s,mid,r)}))
  const lights=Array.from({length:28},()=>[r()*w,(.035+r()*.61)*h])
  const waves=Array.from({length:240},(_,i)=>{
    const v=r()**1.6
    return [r(),r()*w,horizon+v*(h-horizon),(i%7)*3+2]
  })
  const coast=new Pen(w,h)
  coast.rect(0,horizon,w,1,cream)
  for(const k of [-1,1]){
    const u=k===1?w:0
    for(let i=0;i<3;i++){
      const c=tint(sea,top,.22+i*.22)
      coast.fade(.35,()=>{
        for(let j=0;j<w*.19;j++){
          const height=(1-j/(w*.19))*(15+i*9+Math.sin(j*.08+i)*8+Math.cos(j*.02)*13)+r()*2
          coast.rect(u-k*j,horizon-height,1,height+2,c)
        }
      })
    }
  }
  const mx=home&&w>h?w*(w/h<=1.25?.69:.67):w*.5
  const small=matchMedia('(max-height:710px) and (orientation:portrait)').matches
  const size=home?Math.min(w*(w>h?.66:.95),w>h?1.11*h:h*(small?.46:.57)):Math.min(w,h*1.16)
  for(let i=0;i<8;i++)coast.fade(.045,()=>coast.oval(mx,h*(home&&w<=h?(small?.38:.42):.5)+size*.32,size*(.34-i*.019),size*(.085-i*.005),'#407882'))
  return {base,coast,clouds,lights,waves,horizon,canvas:new Pen(w,h),boat:tint(top,dark,.4),gull:tint(sea,dark,.5)}
}
export function sky(bg,level,home=false,seconds=0,width=innerWidth,height=innerHeight){
  const t=seconds
  const w=Math.max(1,Math.min(1000,Math.round(width/Math.max(1,height/410))))
  const h=Math.max(1,Math.round(w*height/Math.max(1,width)))
  if(bg.width!==w||bg.height!==h){bg.width=w;bg.height=h}
  const key=[w,h,...level.t.sky,home,innerHeight<=710].join('-')
  if(bg.skyKey!==key){
    bg.skyKey=key
    bg.layers=bake(w,h,home,level.t.sky)
  }
  const {base,coast,clouds,lights,waves,horizon,canvas:p,boat,gull}=bg.layers
  p.blit(base.c,0,0)
  for(const q of clouds){
    const x=wrap(q.x+t*(q.s*.105+1)+q.s*3,w+q.s*6)-q.s*3
    p.blit(q.p.c,x-q.p.ox,q.y-q.p.oy)
  }
  lights.forEach(([x,y],i)=>p.fade(.42+.32*Math.sin(t*1.8+i*17),()=>p.star(x,y,white,i%3===0?3:1)))
  waves.forEach(([a,x,y,width],i)=>{
    p.g.globalAlpha=a*(.33+.31*Math.sin(i+t*2))
    p.dot(x+4*Math.sin(t*1.7+i),y,white,width,1)
  })
  p.g.globalAlpha=1
  p.blit(coast.c,0,0)
  for(const k of [-1,1]){
    const x=wrap((k===1?w*.92:w*.12)+20-k*t*(k===1?7:10),w+40)-20,y=horizon+h*(k===1?.076:.13)+Math.sin(t*2+k)
    p.fade(.8,()=>{
      p.poly([x,y,x-10,y,x-1,y-15],white)
      p.poly([x+2,y,x+7,y,x+2,y-11],cream)
      p.poly([x-10,y+2,x+9,y+2,x+6,y+5,x-7,y+5],boat)
      p.dot(x-14,y+6,white,23,1)
    })
    for(const [dx,dy] of [[.07,.465],[.085,.45],[.11,.47]]){
      const u=wrap((k===1?w:0)-k*w*dx+8+t*12*k,w+16)-8,v=h*(dy+(k===1?.012:0))+4*Math.sin(t*1.4+dx*3)
      const wing=Math.round(2*Math.sin(t*5+dx*50))
      p.path([u-4,v+wing,u-1,v+1,u,v+3,u+2,v,u+4,v-1+wing],gull)
    }
  }
  bg.getContext('2d').drawImage(p.c,0,0)
}
