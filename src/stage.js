import { Scene, OrthographicCamera, Vector3, Vector2, BufferGeometry, Float32BufferAttribute, Plane, Raycaster, Mesh, Sprite, SpriteMaterial, MeshBasicMaterial, DoubleSide, CanvasTexture, NearestFilter, SRGBColorSpace, WebGLRenderer } from 'three'
import { Pen,trim,canvas } from './pixel.js'
import { W,H,X,Y } from './room.js'
import { roomArt } from './levels.js'
const scale=Math.SQRT2,up=2/Math.sqrt(3)
function pos(x,z,h=0){return new Vector3(x*scale,h*up,z*scale)}
function quad(points,uv=false){
  const geo=new BufferGeometry().setFromPoints(points)
  if(uv)geo.setAttribute('uv',new Float32BufferAttribute([0,1,1,1,1,0,0,0],2))
  geo.setIndex([0,1,2,0,2,3])
  return geo
}
const basis={
  floor:new Plane(new Vector3(0,1,0),0),
  left:new Plane(new Vector3(1,0,0),0),
  right:new Plane(new Vector3(0,0,1),0)
}
export class Stage{
  constructor(mount){
    this.scene=new Scene()
    this.camera=new OrthographicCamera(-X,W-X,Y,Y-H,1,4000)
    this.camera.position.set(Math.sqrt(3/8),.5,Math.sqrt(3/8)).multiplyScalar(1500)
    this.camera.lookAt(0,0,0)
    this.camera.updateMatrixWorld()
    this.ray=new Raycaster()
    this.canvas=canvas(W,H)
    this.group=mount
    this.group.prepend(this.canvas)
    this.canvas.setAttribute('aria-hidden','true')
    const ctx=this.canvas.getContext('webgl2',{alpha:true,antialias:false,preserveDrawingBuffer:true})
    if(ctx){
      this.gl=new WebGLRenderer({canvas:this.canvas,context:ctx,alpha:true,preserveDrawingBuffer:true})
      this.gl.setSize(W,H,false);this.gl.setClearColor(0,0)
    }else this.ctx=this.canvas.getContext('2d')
    this.cache=new Map()
    this.actorFrames=new Set()
    this.instances=new Map()
    this.static=[];this.moving=[];this.targets=[]
    this.fx=new Pen(W,H)
    this.over=new Pen(W,H)
  }
  project(x,z,h=0){
    const v=pos(x,z,h).project(this.camera)
    return [(1+v.x)*W/2,(1-v.y)*H/2]
  }
  cast(u,v){
    this.ray.setFromCamera(new Vector2(2*u/W-1,1-2*v/H),this.camera)
    return this.ray
  }
  position(u,v,h=0){
    const a=this.cast(u,v).ray.intersectPlane(new Plane(new Vector3(0,1,0),-h*up),new Vector3())
    return [a.x/scale,a.z/scale]
  }
  surfaces(u,v){return this.cast(u,v).intersectObjects(this.targets,false).map(hit=>hit.object.userData.area)}
  // A projected texture on each architectural plane retains exact one-pixel joints.
  model(p,face){
    if(this.cache.has(p))return this.cache.get(p)
    const map=new CanvasTexture(p.c)
    map.magFilter=map.minFilter=NearestFilter
    map.generateMipmaps=false
    map.colorSpace=SRGBColorSpace
    const settings={map,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}
    let node
    if(face){
      const q=[[0,0],[W,0],[W,H],[0,H]].map(([u,v])=>this.cast(u,v).ray.intersectPlane(basis[face],new Vector3()))
      node=new Mesh(quad(q,true),new MeshBasicMaterial({...settings,side:DoubleSide}))
    }else{
      node=new Sprite(new SpriteMaterial(settings))
      node.center.set(p.ox/p.c.width,1-p.oy/p.c.height)
      node.scale.set(p.c.width,p.c.height,1)
    }
    node.frustumCulled=false
    this.cache.set(p,node)
    return node
  }
  sheet(order,p,face){
    const node=this.model(p,face)
    node.renderOrder=order
    this.scene.add(node)
    this.static.push({p,node,u:X-p.ox,v:Y-p.oy,order})
  }
  setLevel(level,image){
    this.disposeRoom()
    const add=(order,draw,face)=>{
      const p=new Pen(W,H,X,Y)
      draw(p)
      this.sheet(order,face?p:trim(p),face)
    }
    roomArt(level,add,image)
    this.targets=level.areas.filter(a=>!a.inside).map(a=>{
      const {x,z,w,d,h}=a
      const q=new Mesh(quad([pos(x,z,h),pos(x+w,z,h),pos(x+w,z+d,h),pos(x,z+d,h)]),new MeshBasicMaterial({side:DoubleSide}))
      q.userData.area=a
      q.updateMatrixWorld()
      return q
    })
    for(const [p,o] of [[this.fx,50],[this.over,120]]){
      p.ox=X;p.oy=Y
      this.sheet(o,p)
      p.ox=0;p.oy=0
    }
  }
  disposeRoom(){
    this.scene.clear()
    for(const node of [...this.cache.values(),...this.targets]){
      if(node.isMesh)node.geometry.dispose()
      node.material.map?.dispose()
      node.material.dispose()
    }
    this.cache.clear()
    this.actorFrames.clear()
    this.instances.clear()
    this.static=[];this.moving=[];this.targets=[]
  }
  begin(){
    for(const e of this.moving)this.scene.remove(e.node)
    this.moving.length=0
    this.instances.clear()
    this.hitOrder=null
    this.fx.clear();this.over.clear()
  }
  place(p,order,x,z,h=0,meta={},lift=0,opacity=1){
    // Each outfit, carried item and walking pose produces a texture. Keep
    // a bounded working set even during a long session in the same room.
    if(meta.actor){
      this.actorFrames.delete(p)
      this.actorFrames.add(p)
      if(this.actorFrames.size>112){
        const oldest=this.actorFrames.values().next().value
        const node=this.cache.get(oldest)
        node.material.map.dispose();node.material.dispose()
        this.cache.delete(oldest)
        this.actorFrames.delete(oldest)
      }
    }
    const count=this.instances.get(p)||0
    this.instances.set(p,count+1)
    if(count&&!p.copies)p.copies=[]
    const node=this.model(count?(p.copies[count]??={c:p.c,ox:p.ox,oy:p.oy}):p)
    let [u,v]=this.project(x,z,h)
    u=Math.round(u);v=Math.round(v)-Math.round(lift)
    const [xx,zz]=this.position(u,v,h)
    node.position.copy(pos(xx,zz,h))
    node.renderOrder=order
    node.material.opacity=opacity
    this.scene.add(node)
    const e={p,node,order,u:u-p.ox,v:v-p.oy,opacity,...meta}
    this.moving.push(e)
    return e
  }
  hit(u,v,pad=1){
    // Interactive art is immutable. Cache its silhouette instead of asking the
    // browser for another synchronous canvas read at every pointer move.
    this.hitOrder??=this.moving.filter(e=>e.kind).sort((a,b)=>b.order-a.order)
    for(const e of this.hitOrder){
      const {c,g}=e.p,x=Math.floor(u-e.u),y=Math.floor(v-e.v)
      if(x< -pad||y< -pad||x>=c.width+pad||y>=c.height+pad)continue
      if(!e.p.mask){
        const rgba=g.getImageData(0,0,c.width,c.height).data
        const mask=e.p.mask=new Uint8Array(c.width*c.height)
        for(let i=0;i<mask.length;i++)mask[i]=rgba[4*i+3]>60
      }
      for(let row=Math.max(0,y-pad);row<=Math.min(c.height-1,y+pad);row++){
        const offset=row*c.width
        for(let col=Math.max(0,x-pad);col<=Math.min(c.width-1,x+pad);col++)if(e.p.mask[offset+col])return e
      }
    }
    return null
  }
  composite(ctx){
    ctx.clearRect(0,0,W,H)
    ctx.imageSmoothingEnabled=false
    for(const e of [...this.static,...this.moving].sort((a,b)=>a.order-b.order)){
      if(!e.node.visible)continue
      ctx.globalAlpha=e.opacity??1;ctx.drawImage(e.p.c,e.u,e.v)
    }
    ctx.globalAlpha=1
  }
  draw(useFx=true){
    this.cache.get(this.fx).visible=useFx
    if(this.gl){
      if(useFx)this.cache.get(this.fx).material.map.needsUpdate=true
      this.cache.get(this.over).material.map.needsUpdate=true
      this.gl.render(this.scene,this.camera)
    }else this.composite(this.ctx)
  }
}
