import {Pen,random,tint,cream,white,dark} from './pixel.js'
export function sky(bg,level,home=false,seconds=0){
  const t=home?seconds:0
  const w=Math.min(1000,Math.round(innerWidth/Math.max(1,innerHeight/410))),h=Math.round(w*innerHeight/innerWidth)
  if(bg.width!==w||bg.height!==h){bg.width=w;bg.height=h}
  const p=new Pen(w,h),a=random(9),[top,mid,sea]=level.t.sky
  const horizon=Math.floor(h*.72)
  for(let i=0;i<h;i++)p.rect(0,i,w,1,i<horizon?tint(top,mid,Math.floor(24*i/horizon)/24):tint(mid,sea,.58+.42*(i-horizon)/(h-horizon)))
  const clouds=(x,y,s)=>{
    const col=tint(mid,white,.57)
    p.g.save()
    p.g.beginPath()
    p.g.rect(x-s*4,y-2*s,8*s,2*s+4)
    p.g.clip()
    p.fade(.72,()=>{
      let parts=[]
      for(let j=-3;j<4;j++){
        const xx=x+s*.55*j,r=(1.4-Math.abs(j)*.23)*(.75+a()*.46)*s
        parts.push([xx,r])
        p.oval(xx,y,r,r*.65,col)
      }
      p.rect(x-s*2.3,y-2,s*4.65,4,col)
      for(const [xx,r] of parts)p.oval(xx,y+1,r,r*.5,mid)
      p.rect(x-s*1.9,y,s*3.85,3,mid)
    })
    p.g.restore()
    p.fade(.6,()=>{
      for(let i=1;i<5;i++)p.dot(x-s*(a()+1.6),y+3*i,col,7+a()*s,1)
    })
  }
  for(const [x,y,s] of [[.006,.29,28],[.989,.38,34],[.15,.46,10],[.85,.17,9],[.15,.67,18],[.9,.68,28],[.03,.63,18]])clouds((x*w+t*(s*.105+1)+s*3)%(w+s*6)-s*3,y*h,s)
  for(let i=0;i<28;i++){
    const x=a()*w,y=(.035+a()*.61)*h
    p.fade(.42+.32*Math.sin(t*1.8+i*17),()=>p.star(x,y,white,i%3===0?3:1))
  }
  p.rect(0,horizon,w,1,cream)
  for(let i=0;i<240;i++){
    const v=a()**1.6
    p.fade(a()*(.33+.31*Math.sin(i+t*2)),()=>p.dot(a()*w+4*Math.sin(t*1.7+i),horizon+v*(h-horizon),white,(i%7)*3+2,1))
  }
  for(const k of [-1,1]){
    let u=k===1?w:0
    for(let i=0;i<3;i++){
      const c=tint(sea,top,.22+i*.22)
      for(let j=0;j<w*.19;j++){
        const height=(1-j/(w*.19))*(15+i*9+Math.sin(j*.08+i)*8+Math.cos(j*.02)*13)+a()*2
        p.fade(.35,()=>p.rect(u-k*j,horizon-height,1,height+2,c))
      }
    }
    const x=((k===1?w*.92:w*.12)+20+w+40-k*t*(k===1?7:10))%(w+40)-20,y=horizon+h*(k===1?.076:.13)+Math.sin(t*2+k)
    p.fade(.8,()=>{
      p.poly([x,y,x-10,y,x-1,y-15],white)
      p.poly([x+2,y,x+7,y,x+2,y-11],cream)
      p.poly([x-10,y+2,x+9,y+2,x+6,y+5,x-7,y+5],tint(top,dark,.4))
      p.dot(x-14,y+6,white,23,1)
    })
    for(const [dx,dy] of [[.07,.465],[.085,.45],[.11,.47]]){
      const x=(u-k*w*dx+2*w+32+t*12*k)%(w+16)-8,y=h*(dy+(k===1?.012:0))+4*Math.sin(t*1.4+dx*3)
      const wing=Math.round(2*Math.sin(t*5+dx*50))
      p.path([x-4,y+wing,x-1,y+1,x,y+3,x+2,y,x+4,y-1+wing],tint(sea,dark,.5))
    }
  }
  const mx=home&&w>h?w*(w/h<=1.25?.69:.67):w*.5
  const size=home?Math.min(w*(w>h?.66:.95),w>h?1.11*h:h*.57):Math.min(w,h*1.16)
  for(let i=0;i<8;i++)p.fade(.045,()=>p.oval(mx,h*(home&&w<=h?.42:.5)+size*.32,size*(.34-i*.019),size*(.085-i*.005),'#407882'))
  bg.getContext('2d').drawImage(p.c,0,0)
}
