import { Pen, trim, ink,dark,oak,walnut,honey,cream,white,blush,milk,pine } from './pixel.js'
const kraft=['#ffc779','#df9252','#b76840','#8d4741','#ffe4a8']
const tape=['#ffdf9d','#fac47d','#d19255','#c67f53','#fff3be']
const memo=new Map()
export function carton(box,open=false,frame=6){
  const key=JSON.stringify([box.style,box.size,open?frame:0])
  if(memo.has(key))return memo.get(key)
  const [w,d,h]=box.size,p=new Pen(176,160,88,113)
  p.fade(.20,()=>p.oval(2,4,(w+d)*.50,(w+d)*.24,'#773f50'))
  p.at(-(w-d)/2,-(w+d)/4,()=>{
    p.block(0,0,0,w,d,h,kraft)
    p.edge([1,d,2],[w-2,d,2],'#c77843')
    p.edge([w,2,2],[w,d-2,2],'#91493f')
    p.edge([w-1,d,1],[w-1,d,h-1],kraft[0])
    p.edge([1,d,1],[1,d,h-1],kraft[0])
    p.edge([w,1,1],[w,1,h-1],kraft[3])
    p.side(w,d*.5-6,h-12,12,4,walnut[3],ink)
    p.edge([w,d*.5-5,h-12],[w,d*.5+5,h-12],oak[1])
    for(let i=0;i<3;i++)p.edge([w,5+i*2,4],[w,5+i*2,8+i%2],kraft[3])
    p.front(w/2-4,d,h-8,8,8,tape[1],kraft[3])
    p.front(w/2-3,d,h-7,2,6,tape[0])
    if(open){
      p.top(0,0,h,w,d,'#7c3f40',ink)
      p.face([[0,0,h],[0,d,h],[w/2,d,h],[w/2,w/2,h]],'#965141',ink)
      p.face([[0,0,h],[w,0,h],[w,d/2,h],[d/2,d/2,h]],'#ae6042',ink)
      // Each pair has its own hinge. The rear flaps stop upright and the
      // nearer pair folds down, carrying the strip of paper tape with it.
      const t=frame/6
      const hinge=(x,y,k)=>{
        const r=Math.hypot(x,y),angle=Math.PI+(Math.atan2(y,x)-Math.PI)*k
        return [Math.round(r*Math.cos(angle)),Math.round(r*Math.sin(angle))]
      }
      const [b,back]=hinge(10,9,Math.min(1,t*1.3))
      const [a,up]=hinge(11,1,1-(1-t)**1.5)
      const rise=h+up,high=h+back
      p.face([[0,0,h],[-b,0,high],[-b,d,high],[0,d,h]],kraft[0],ink)
      p.edge([-b+1,1,high],[-b+1,d-1,high],kraft[4])
      p.face([[0,0,h],[0,-b,high],[w,-b,high],[w,0,h]],kraft[1],ink)
      p.edge([0,-b+1,high],[w-1,-b+1,high],kraft[0])
      p.face([[w,0,h],[w,d,h],[w+a,d,rise],[w+a,0,rise]],kraft[0],ink)
      p.edge([w+a*.89,1,rise],[w+a*.89,d-1,rise],kraft[4])
      p.face([[0,d,h],[w,d,h],[w,d+a,rise],[0,d+a,rise]],'#ffda92',ink)
      p.edge([1,d+a*.9,rise],[w-1,d+a*.9,rise],kraft[4])
      p.face([[w/2-4,d,h],[w/2+4,d,h],[w/2+4,d+a*.9,rise],[w/2-4,d+a*.9,rise]],tape[0])
    } else {
      p.top(w/2-4,1,h,8,d-2,tape[0],kraft[1])
      p.edge([w/2,0,h],[w/2,d,h],kraft[3])
      p.edge([w/2+3,2,h],[w/2+3,d-1,h],tape[4])
      p.top(3,3,h,8,8,milk[0],kraft[2])
      for(let k=0;k<3;k++)p.edge([4,5+2*k,h],[9-k,5+2*k,h],dark,1,k===2?2:1)
    }
    p.front(4,d,4,17,14,cream,walnut[2])
    p.edge([5,d,17],[20,d,17],white)
    const [u,v]=p.pt(12,d,11)
    if(box.style===1){
      p.poly([u-6,v-5,u-2,v-6,u,v-3,u+3,v-3,u+6,v,u+5,v+3,u+3,v+2,u+3,v+6,u-4,v+3,u-4,v-1,u-6,v-2],pine[1],pine[3])
    }else if(box.style===0)p.heart(u,v,blush[2])
    else{
      p.oval(u,v,4,4,pine[2],ink);p.oval(u,v,2,2,cream)
      p.dot(u-1,v-2,honey[1],2);p.dot(u+4,v+3,blush[2],2)
    }
    for(let j=0;j<2;j++){
      const [x,y]=p.pt(w-10+j*5,d,6)
      p.line(x,y,x,y-6,dark);p.path([x-2,y-5,x,y-7,x+2,y-4],dark)
    }
  })
  const t=trim(p,2);memo.set(key,t)
  return t
}
