// Small, integer-only paint tools for the 2:1 dimetric artwork.
export const ink='#513649', dark='#714854', cream='#fff3cd', white='#fffdf0'
export const oak=['#ffc27e','#db8857','#b36149','#874856','#ffdf9c','#a6553e']
export const birch=['#ffdfa0','#efa76d','#c97a57','#9b5850','#fff4c6','#a95a4b']
export const walnut=['#d5875f','#ae5f4b','#854253','#663b4c','#ffbb76','#713c46']
export const milk=['#fff6da','#ffe4b3','#e2ab91','#ab706a','#fffef0','#b98472']
export const pine=['#93d6bb','#64afa0','#46818e','#405775','#d0eec9','#3e7379']
export const blush=['#ffb299','#ee827c','#c75765','#9d4662','#ffe1b7','#aa4661']
export const blue=['#a4cde6','#7d9dcd','#606da1','#4a4c7d','#e1f3f8','#525b91']
export const honey=['#ffe592','#f9ad46','#de6c3e','#9c4848','#fff3b7','#c26649']
export const lilac=['#e7c5f1','#c49dd6','#986ea7','#704c88','#fff1f8','#8a5a91']
export const green=['#d2e788','#91bf65','#54a069','#367168','#fff7b0','#467658']
export function random(seed=1) {
  return () => ((seed=Math.imul(1664525,seed)+1013904223>>>0) / 4294967296)
}
export function tint(a,b,t) {
  const aa=parseInt(a.slice(1),16),bb=parseInt(b.slice(1),16)
  return '#'+[16,8,0].map(s=>Math.round(((aa>>s)&255)*(1-t)+((bb>>s)&255)*t).toString(16).padStart(2,'0')).join('')
}
const rnd=Math.round
export function canvas(w,h) {
  const a=document.createElement('canvas')
  a.width=w; a.height=h
  return a
}
export class Pen {
  constructor(w,h,ox=0,oy=0){
    this.c=canvas(w,h);this.g=this.c.getContext('2d',{willReadFrequently:true})
    this.g.imageSmoothingEnabled=false
    this.ox=ox;this.oy=oy
    this.g.translate(ox,oy)
  }
  clear(){this.g.clearRect(-this.ox,-this.oy,this.c.width,this.c.height)}
  at(x,y,fn){
    this.g.save();this.g.translate(rnd(x),rnd(y));fn(this);this.g.restore()
  }
  mirror(fn){this.g.save();this.g.scale(-1,1);fn(this);this.g.restore()}
  fade(a,fn){this.g.save();this.g.globalAlpha*=a;fn(this);this.g.restore()}
  dot(x,y,c,w=1,h=w){
    if(!c)return
    const g=this.g
    if(g.fillStyle!==c)g.fillStyle=c
    g.fillRect(rnd(x),rnd(y),rnd(w),rnd(h))
  }
  rect(x,y,w,h,c,o){
    x=rnd(x);y=rnd(y);w=rnd(w);h=rnd(h)
    if(o){this.dot(x,y,o,w,h);this.dot(x+1,y+1,c,w-2,h-2)}
    else this.dot(x,y,c,w,h)
  }
  line(x,y,u,v,c,s=1,step=1){
    const n=Math.max(1,rnd(Math.max(Math.abs(u-x),Math.abs(v-y))))
    for(let i=0;i<=n;i+=step)this.dot(x+(u-x)*i/n,y+(v-y)*i/n,c,s)
  }
  path(p,c,s=1,step=1){
    for(let i=2;i<p.length;i+=2)this.line(p[i-2],p[i-1],p[i],p[i+1],c,s,step)
  }
  poly(p,c,o){
    if(c){
      let min=9999,max=-9999,n=p.length
      for(let i=1;i<n;i+=2){min=Math.min(min,p[i]);max=Math.max(max,p[i])}
      for(let y=Math.ceil(min);y<=max;y++){
        const xs=[]
        for(let i=0;i<n;i+=2){
          const j=(i+2)%n,a=p[i+1],b=p[j+1]
          if((a<=y&&b>y)||(b<=y&&a>y))xs.push(p[i]+(p[j]-p[i])*(y-a)/(b-a))
        }
        xs.sort((a,b)=>a-b)
        for(let i=0;i<xs.length;i+=2){
          let x=rnd(xs[i]);this.dot(x,y,c,rnd(xs[i+1])-x+1,1)
        }
      }
    }
    if(o)this.path([...p,p[0],p[1]],o)
  }
  oval(x,y,rx,ry,c,o){
    rx=rnd(rx);ry=rnd(ry)
    if(rx<0||ry<0)return
    if(o){this.oval(x,y,rx,ry,o);this.oval(x,y,rx-1,ry-1,c);return}
    for(let i=-ry;i<=ry;i++){
      const d=Math.floor((rx+.35)*Math.sqrt(1-(i/(ry+.28))**2))
      this.dot(x-d,y+i,c,2*d+1,1)
    }
  }
  round(x,y,w,h,c,o,r=2){
    if(o){this.round(x,y,w,h,o,null,r);this.round(x+1,y+1,w-2,h-2,c,null,Math.max(0,r-1));return}
    for(let i=0;i<h;i++){const d=Math.max(0,r-i,r-(h-1-i));this.dot(x+d,y+i,c,w-2*d,1)}
  }
  stamp(x,y,rows,pal){
    rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)this.dot(x+i,y+j,pal[r[i]])})
  }
  blit(image,x,y,scale=1){
    this.g.drawImage(image,rnd(x),rnd(y),rnd(image.width*scale),rnd(image.height*scale))
  }
  // Plumb lines and the two receding axes of the room.
  pt(x,z,h=0){return [x-z,(x+z)/2-h]}
  edge(a,b,c,s=1,d=1){this.line(...this.pt(...a),...this.pt(...b),c,s,d)}
  face(p,c,o){this.poly(p.flatMap(a=>this.pt(...a)),c,o)}
  top(x,z,h,w,d,c,o){this.face([[x,z,h],[x+w,z,h],[x+w,z+d,h],[x,z+d,h]],c,o)}
  front(x,z,h,w,a,c,o){this.face([[x,z,h],[x+w,z,h],[x+w,z,h+a],[x,z,h+a]],c,o)}
  side(x,z,h,d,a,c,o){this.face([[x,z,h],[x,z+d,h],[x,z+d,h+a],[x,z,h+a]],c,o)}
  block(x,z,h,w,d,a,p=oak,o=ink,lit=true){
    this.front(x,z+d,h,w,a,p[1],o)
    this.side(x+w,z,h,d,a,p[2],o)
    this.top(x,z,h+a,w,d,p[0],o)
    if(lit&&w>3&&d>3&&p[4]){
      this.edge([x+1,z+d-1,h+a],[x+w-1,z+d-1,h+a],p[4])
      this.edge([x+w-1,z+1,h+a],[x+w-1,z+d-1,h+a],p[4])
    }
  }
  flower(x,y,c=white,m='#ee9647',r=1){
    for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])this.dot(x+dx*r,y+dy*r,c,r)
    this.dot(x,y,m,r)
  }
  star(x,y,c=white,r=3){
    this.line(x-r+1,y,x+r-1,y,c);this.line(x,y-r,x,y+r,c)
    if(r>=4)this.dot(x-1,y-1,c,3)
  }
  heart(x,y,c='#e96765'){
    this.stamp(x-3,y-3,['.xx.xx.','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','...x...'],{x:c})
  }
}
export function trim(p,margin=1){
  const {c,g,ox,oy}=p,w=c.width,h=c.height
  const pix=g.getImageData(0,0,w,h).data
  let m=w,n=h,r=0,b=0
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(pix[(j*w+i)*4+3]){
    m=Math.min(m,i);n=Math.min(n,j);r=Math.max(r,i);b=Math.max(b,j)
  }
  if(m===w)return p
  const t=new Pen(r-m+1+2*margin,b-n+1+2*margin,ox-m+margin,oy-n+margin)
  t.blit(c,-ox,-oy)
  return t
}
