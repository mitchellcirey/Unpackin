import { floorBlocks, bounds, inside, base, footprint } from './support.js'
import { A,B } from './room.js'

const spacing=4,cols=A/spacing,rows=B/spacing
const directions=[[1,0],[0,1],[-1,0],[0,-1],[-1,-1],[1,1],[1,-1],[-1,1]]
const world=i=>[i%cols*spacing,Math.floor(i/cols)*spacing]
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)

// Flood the connected walkable floor. A destination can sit in a bookcase,
// so score nearby reachable cells instead of routing through a solid object.
export function route(from,to,blocks,stand=9){
  const slots=cols*rows,walkable=new Uint8Array(slots)
  const legal=(x,z)=>x>=7&&x<=A-7&&z>=7&&z<=B-7&&!blocks.some(b=>inside(x,z,b,5))
  const step=(a,b)=>{
    const n=Math.ceil(distance(a,b)/2)
    for(let k=1;k<n;k++)if(!legal(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false
    return true
  }
  let nearest=Infinity,start=-1
  for(let j=0;j<slots;j++){
    const [x,z]=world(j)
    if(!legal(x,z))continue
    walkable[j]=1
    const r=(x-from[0])**2+(z-from[1])**2
    if(r<nearest){nearest=r;start=j}
  }
  if(start===-1)return []
  const queue=new Int16Array(slots),prev=new Int16Array(slots).fill(-1),cost=new Float32Array(slots)
  let best=start,low=Infinity,head=0,tail=1
  queue[0]=start;prev[start]=start
  while(head<tail){
    const i=queue[head++],[x,z]=world(i)
    const dx=x-to[0],dz=z-to[1],r=Math.hypot(dx,dz)
    const score=Math.abs(r-stand)+Math.max(0,stand-r)*2+cost[i]*.025+(dx+dz<0?3:0)
    if(score<low){best=i;low=score}
    for(const [a,b] of directions){
      const j=i+b*cols+a
      if(!walkable[j]||prev[j]!==-1)continue
      if(a&&b&&(!walkable[i+a]||!walkable[i+b*cols]))continue
      prev[j]=i;cost[j]=cost[i]+Math.hypot(a,b)*spacing;queue[tail++]=j
    }
  }
  const chain=[]
  for(let j=best;j!==start;j=prev[j])chain.push(world(j))
  chain.push(world(start))
  const path=[]
  let at=from
  for(let i=chain.length-1;i>=0;){
    let j=0
    while(j<i&&!step(at,chain[j]))j++
    if(distance(at,chain[j])>.01)path.push(chain[j])
    at=chain[j];i=j-1
  }
  return path
}
const source=(l,item,o)=>o?.area==='storage'?[A-12,B-28]:o?[o.x,o.z]:[l.boxes[item.box].x,l.boxes[item.box].z]

export class Walker{
  constructor(g){
    this.g=g
    this.queue=[]
    this.step=0;this.dir=0;this.back=false
    this.stride=0;this.pose='idle'
    const start=g.level.startAt||[151,182]
    const blocks=this.obstacles(g.state)
    const safe=route(start,start,blocks,0).at(-1)||start
    this.x=safe[0];this.z=safe[1]
  }
  obstacles(state,skip){
    const l=this.g.level
    const b=floorBlocks(l,state)
    if(l.cat&&l.cat[2]===0&&this.g.pet)b.push(bounds(l.cat[0],l.cat[1],18,13))
    for(const it of l.items){
      const o=state.placed[it.key]
      if(skip!==it&&base(l,o)?.h===0)b.push(bounds(o.x,o.z,...footprint(it,o.turned)))
    }
    return b
  }
  // Commands reserve the final positions in the save straight away. Rewind the
  // visible room until each pickup and delivery really happens on screen.
  visual(counting=false){
    const state=this.g.state
    if(!this.queue.length)return state
    const placed={...state.placed},cleared={...state.cleared},tidied={...state.tidied}
    for(let i=this.queue.length-1;i>=0;i--){
      const job=this.queue[i]
      if(job.mess){delete cleared[job.mess.key];continue}
      const k=job.item.key
      if(job.from&&(counting||!job.picked))placed[k]=job.from
      else if(job.picked&&!counting)placed[k]={area:'storage'}
      else delete placed[k]
      if(job.item.start&&!job.tidy)delete tidied[k]
    }
    return {...state,placed,cleared,tidied}
  }
  get busy(){return !!this.queue.length}
  get walking(){return !!this.aside||this.busy&&(this.queue[0].phase!=='wait'||!!this.queue[0].dest)}
  pick(item){
    this.aside=null
    const from=this.g.state.placed[item.key]
    const job={item,from,tidy:!!this.g.state.tidied[item.key],phase:'begin'}
    this.queue.push(job)
    return job
  }
  cancel(){
    if(this.queue.at(-1)?.item&&!this.queue.at(-1).dest)this.queue.pop()
    if(!this.busy)this.rest()
  }
  rest(){
    this.pose='idle';this.step=0;this.back=false;this.dir=0;this.aside=null
  }
  clear(){this.queue.length=0;this.rest()}
  send(job,dest){
    job.dest=dest
    if(!this.g.motion)this.flush()
  }
  wipe(mess){
    this.aside=null
    this.queue.push({mess,phase:'begin'})
    if(!this.g.motion)this.flush()
  }
  flush(){
    let job
    while(this.busy){
      const next=this.queue[0]
      if(next.item&&!next.dest){
        next.phase='wait';next.picked=true;break
      }
      job=this.queue.shift()
    }
    this.rest()
    if(job)this.g.arrive(job)
  }
  face(dx,dz){
    this.dir=Math.abs(dx-dz)<3?0:Math.sign(dx-dz)
    this.back=dx+dz< -1
  }
  headTo(q){
    const l=this.g.level
    q.target=q.mess?[q.mess.x,q.mess.z]:source(l,q.item,q.picked?q.dest:q.from)
    const state=this.visual(),blocks=this.obstacles(state,q.item)
    const spot=q.picked?q.dest:q.from
    q.height=q.mess?q.mess.h:spot?base(l,spot)?.h||0:l.boxes[q.item.box].size[2]
    const ground=base(l,spot)?.h===0
    const stand=q.mess?10:ground?Math.max(...footprint(q.item,spot.turned))*.55+6:10
    q.path=route([this.x,this.z],q.target,blocks,stand)
    q.phase='walk'
    this.pose=q.picked?'carry':'idle'
  }
  stroll(dt){
    if(this.busy)return
    this.idleTime=(this.idleTime||0)+dt
    const t=this.idleTime
    if(t<2.2){
      if(t>.5){this.pose='wave';this.step=Math.floor(t*5)%4}
      return
    }
    if(this.till&&t<this.till){
      if(this.till-t<1.25)this.rest()
      else if(this.pose==='wave')this.step=Math.floor(t*5)%4
      return
    }
    if(!this.tour){
      const l=this.g.level
      this.visit=(this.visit||0)+1
      this.visitPet=this.g.pet&&l.cat&&this.visit%4===1
      const focus=this.visitPet?l.cat:this.visit%4===2?[128,97]:this.visit%4===3?[211,178]:[150,185]
      this.destination=focus
      this.tour=route([this.x,this.z],focus,this.obstacles(this.g.state),this.visitPet?14:3)
      this.rest()
    }
    if(this.tour.length){
      const [x,z]=this.tour[0],dx=x-this.x,dz=z-this.z,r=Math.hypot(dx,dz),dist=Math.min(r,dt*54)
      this.x+=dx*dist/r;this.z+=dz*dist/r
      this.face(dx,dz);this.stride+=dist;this.step=1+Math.floor(this.stride/6)%8
      if(r<=dist)this.tour.shift()
    }
    if(!this.tour.length){
      this.tour=null;this.till=t+3.5
      this.rest()
      if(this.visitPet){
        this.face(this.destination[0]-this.x,this.destination[1]-this.z)
        this.g.petTill=performance.now()+2050;this.pose='lift'
      }else if(this.visit%2===0)this.pose='wave'
    }
  }
  // Leave the object visible. Pick a short, unobstructed step to the side,
  // preferring a spot that clears the freshly placed item's sight line.
  stepAside(q){
    if(this.busy||!q.dest||q.dest.area==='storage'||!this.g.motion)return
    const {x,z}=q.dest
    const dx=this.x-this.z-x+z,dy=(this.x+this.z-x-z)/2+q.height
    if(Math.abs(dx)>28||dy>56||dy< -24)return
    const blocks=this.obstacles(this.g.state),side=dx<0?-1:1
    let best=Infinity
    for(const k of [side,-side])for(const [a,b] of [[13,-13],[23,0],[0,-23],[11,-10],[21,-8],[8,-21],[-4,-24],[24,4]]){
      const u=this.x+a*k,v=this.z+b*k
      const gap=Math.abs(u-v-x+z)
      if(gap<Math.max(21,Math.abs(dx)+4)||u<8||v<8||u>A-8||v>B-8)continue
      let clear=true
      for(let i=1;i<=8;i++)if(blocks.some(o=>inside(this.x+a*k*i/8,this.z+b*k*i/8,o,5))){clear=false;break}
      if(!clear)continue
      const cost=Math.hypot(a,b)+Math.max(0,31-gap)*2
      if(cost<best){this.aside=[u,v];best=cost}
    }
  }
  tick(dt){
    if(!this.busy){
      if(!this.aside)return
      const [x,z]=this.aside,dx=x-this.x,dz=z-this.z
      const total=Math.hypot(dx,dz),m=Math.min(total,dt*85)
      this.face(dx,dz)
      this.stride+=m;this.step=1+Math.floor(this.stride/6)%8
      if(m>=total){this.x=x;this.z=z;this.rest()}
      else{this.x+=m*dx/total;this.z+=m*dz/total}
      return
    }
    if(!this.g.motion){this.flush();return}
    const q=this.queue[0]
    if(q.phase==='begin'||q.phase==='wait'&&q.dest)this.headTo(q)
    if(q.phase==='walk'){
      const speed=this.g.save.fast?265:136
      let move=Math.min(dt,.065)*speed
      while(q.path.length&&move>0){
        const [x,z]=q.path[0],dx=x-this.x,dz=z-this.z
        this.face(dx,dz)
        const r=Math.hypot(dx,dz),dist=Math.min(r,move)
        this.x+=dx*dist/r;this.z+=dz*dist/r
        this.stride+=dist;move-=dist
        this.step=1+Math.floor(this.stride/6)%8
        if(r<=dist)q.path.shift()
      }
      if(!q.path.length){
        this.face(q.target[0]-this.x,q.target[1]-this.z)
        this.step=0
        this.pose=q.mess?'wipe':q.height>=28?(q.picked?'offer':'reach'):q.picked?'put':'lift'
        q.phase='reach';q.delay=q.duration=this.g.save.fast?.14:q.mess?.40:.27
      }
    }else if(q.phase==='reach'){
      q.delay-=dt
      if(q.mess)this.step=Math.floor((1-q.delay/q.duration)*6)%4
      if(q.delay>0)return
      if(q.picked||q.mess){
        this.queue.shift()
        this.rest()
        this.g.arrive(q)
        this.stepAside(q)
      }else{
        q.picked=true;q.phase='wait'
        this.pose='carry';this.dir=this.dir||1;this.back=false
        this.g.onPick(q)
      }
    }
  }
}
