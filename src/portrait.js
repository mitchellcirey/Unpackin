import {ink,white,cream,honey,blush,pine,lilac} from './pixel.js'

// Anchored at the base of the neck. The near locks are drawn over the
// shoulders, and the far locks sit behind the body as she changes direction.
function curl(p,x,y,r,s,lit=false){
  p.oval(x,y,r,r,s.deep,ink)
  p.oval(x-1,y-1,r-1,r-1,s.hair)
  p.path([x-r+1,y-1,x-1,y-r+1,x+1,y-r+2],lit?s.glow:s.shine)
}
export function hairBehind(p,m){
  const {look,s,cycle,side,back}=m
  const a=side?-2:0,h=s.hair,d=s.deep,k=s.shine
  const swing=Math.round(cycle*2)
  if(look===0){
    p.poly([a-11,-15,a-9,-21,0,-23,a+11,-16,a+11,-6,a+14,1,a+12,6,6,9,-8,8,-13,5,-14,1,-11,-6],d,ink)
    for(const i of [-1,1]){
      const x=a+i*10
      p.path([x,-15,x+i,-7,x,-4,x+3*i,2,x+i+swing,6,x-2*i,7],h,3)
      p.path([x,-11,x-i,-5,x+2*i,1,x+i+swing,4],k)
    }
  }else if(look===1){
    const x=side?-7:-3
    for(const [u,v,r] of [[-5,0,5],[0,-4,5],[5,-2,5],[8,1,4],[3,4,6],[-3,4,6]])curl(p,x+u,-24+v,r,s)
    p.oval(x,-24,6,5,h)
    p.path([x-6,-26,x-4,-28,x-2,-27,x+1,-29,x+5,-27],k,2)
    p.round(x-6,-23,15,4,pine[0],ink,1)
    p.line(x-4,-22,x+6,-22,pine[4])
  }else if(look===2){
    p.poly([a-11,-14,0,-21,10,-16,11,-5,13,-1,8,2,-9,2,-14,-2,-12,-4],h,d)
    p.path([-13,-2,-7,0,1,-2,6,0,12,-2],d,2)
    p.line(a-10,-10,a-12,-3,k,2)
  }else if(look===3){
    for(const i of [1,-1]){
      for(const [j,dx,y,r] of [[1,8,-16,6],[0,11,-11,6],[2,10,-5,7],[3,11,1,6],[4,8,5,5]]){
        curl(p,a+i*dx+(j>2?swing:0),y,r,s)
      }
    }
    p.oval(a,-5,12,13,d)
  }else if(look===4){
    if(back)return
    const x=side?-10:-7
    p.oval(x,-20,6,5,h,d)
    p.poly([x-2,-21,x-9,-18,x-9,-11,x-7,-3,x-12+swing,3,x-8+swing,3,x-4+swing,0,x,-7,x+1,-16],d,ink)
    p.path([x-3,-19,x-7,-16,x-7,-10,x-5,-5,x-7+swing,0],h,3)
    p.path([x-5,-18,x-8,-15,x-7,-11],k)
    p.round(x-2,-22,4,6,blush[1],ink,1)
    p.path([x-1,-19,x-5,-14,x-4,-10],blush[2],2)
  }else{
    p.poly([a-10,-15,10,-15,9,-5,12,-1,6,-2,4,2,1,0,-4,3,-6,-1,-11,-1,-9,-6,-12,-6],h,d)
    p.line(-9,-6,-8,-2,k,2)
  }
}

export function face(p,m){
  const {look,s,side,back,blink}=m
  const d=s.deep,h=s.hair,k=s.shine,l=s.glow
  const a=side?2:0
  // Narrower jaw, side part, brows, lashes and just a few pixels for the smile.
  p.oval(0,-13,11,11,d,ink)
  p.oval(-1,-15,10,9,h)
  if(look===1||look===3){
    for(const [x,y,r] of [[-8,-18,5],[-4,-21,4],[2,-21,4],[7,-19,5],[9,-14,4],[-10,-13,4]])curl(p,x,y,r,s)
    p.oval(0,-15,10,8,h)
  }
  if(back){
    if(look===0||look===2){
      const end=look===0?7:1
      p.poly([-10,-15,8,-18,11,-6,10,end-3,7,end,-4,end+1,-10,end-2],h)
      for(const i of [-7,-3,1,5,8]){
        p.path([i,-14,i-1,-8,i+1,-3,i,end-1],d)
        p.line(i-1,-12,i,-9,k)
      }
      p.path([-10,-3,-6,end-1,-1,end-2,4,end-1,9,end-4],d)
    }else if(look===3){
      for(const [x,y] of [[-6,-8],[3,-9],[8,-5],[-3,-2],[4,2],[-4,4]])curl(p,x,y,6,s)
    }else{
      for(let i=-8;i<=7;i+=4)p.path([i,-13,i-1,-8,i*.6,-3],d)
      if(look===1)p.path([-9,-5,-6,-3,-2,-4,3,-2,8,-6],s.shine,2)
    }
    p.path([-8,-18,-4,-21,1,-21,6,-19],k,2)
    if(look===4){
      p.round(-6,-19,6,4,blush[2],ink,1)
      p.path([-4,-17,-7,-11,-4,-3,-5,4,-9,7,-10,6],d,7)
      p.path([-4,-17,-7,-11,-4,-3,-5,4,-9,7],h,4)
      p.path([-4,-16,-7,-11,-5,-5],k)
    }
    return
  }
  const b=side?1:0
  p.at(a,0,()=>{
    p.poly([-9,-15,-5,-20,4,-19,9,-15,9,-9,7,-6,3+b,-3,0,-2,-5,-4,-8,-7],s.shade,d)
    p.poly([-7,-13,-4,-18,5,-18,8,-15,8,-9,6,-6,3+b,-4,0,-3,-4,-5,-7,-8],s.skin)
    p.oval(-9,-9,2,3,s.skin,d);p.dot(-10,-9,s.shade,2)
    if(!side)p.oval(9,-9,2,3,s.skin,d)
    for(const i of [-1,1]){
      const x=i*4+b-(side&&i>0?1:0)
      const tail=x+i*2
      p.line(x-i,-14,tail,-15,h)
      if(blink){
        p.path([x-i,-10,x+1,-10,tail,-11],d)
      }else{
        p.rect(x-1,-12,3,3,white)
        p.line(x-i,-12,tail,-12,ink)
        p.dot(tail,-13,ink)
        p.rect(x,-11,2,3,s.eyes)
        p.dot(x,-11,d,2,1);p.dot(x+1,-11,white)
        p.dot(x,-9,d,2,1)
      }
      p.dot(x+(i<0?-2:1),-8,s.pink,2,1)
      if(look===5){p.dot(x+i,-7,s.shade);p.dot(x,-8,s.shade)}
      if(!side||i<0){
        p.dot(i*9,-7,honey[1],2,2)
        p.dot(i*9,-7,cream)
        if(look===1||look===3)p.oval(i*9,-5,1,2,null,honey[0])
      }
    }
    if(look===3){
      for(const x of [-4+b,4+b])p.path([x-3,-13,x+3,-13,x+3,-10,x+2,-8,x-2,-8,x-3,-10,x-3,-13],ink)
      p.line(b-1,-11,b+1,-11,ink)
    }
    p.line(b,-9,b+1,-8,s.shade)
    p.path([b-2,-6,b,-5,b+2,-6],look===1?'#7c3645':'#ab484d')
    p.dot(b,-5,blush[1])
  })
  if(look===0){
    p.poly([-11,-12,-10,-19,-4,-24,3,-23,9,-19,10,-13,5,-15,2,-19,-3,-15,-7,-13,-9,-9,-10,-6],h,d)
    p.path([-10,-12,-6,-15,0,-18,2,-21],d,2)
    p.path([-9,-16,-6,-19,-2,-20,1,-22],k,2)
    p.path([4,-21,8,-18,9,-15],k,2)
    p.path([-8,-6,-10,-2,-8,2,-10,6,-8,8],d,3)
    p.path([-8,-6,-9,-2,-7,2,-9,5],h,2)
    p.line(-11,-16,-7,-17,honey[0],2);p.dot(-9,-17,white,2,1)
  }else if(look===1){
    p.path([-10,-10,-8,-16,-4,-18,2,-19,7,-17,10,-14],d,3)
    p.path([-10,-14,-7,-19,0,-21,6,-20,10,-16],pine[1],2)
    p.path([-8,-18,-5,-20,0,-21],pine[4])
    p.path([-10,-12,-12,-8,-10,-6,-11,-3],d,2)
    p.line(-9,-12,-10,-9,k)
    p.dot(4,-19,k,2,2)
  }else if(look===2){
    p.poly([-11,-9,-10,-18,-6,-22,1,-23,8,-20,11,-14,6,-15,3,-18,0,-16,-4,-16,-7,-12,-7,-7,-10,0],h,d)
    p.path([-8,-12,-7,-8,-10,-2,-7,1],k,3)
    p.path([-10,-15,-8,-20,-4,-21,-2,-19,-4,-16,-7,-14],k,2)
    p.path([-10,-16,-7,-22,0,-24,6,-22,9,-18],blush[2],2)
    p.dot(-8,-20,cream,2,2)
    p.line(4,-19,8,-16,l,2)
  }else if(look===3){
    p.path([-9,-9,-9,-15,-6,-18,-1,-20,4,-19,9,-14],d,3)
    p.path([-8,-16,-6,-17,-3,-16,-1,-18],h,2)
    p.path([-8,-4,-6,0,-9,4,-6,8],d,4)
    p.path([-8,-4,-6,0,-9,4,-6,8],k,1)
    p.flower(-11,-16,lilac[0],honey[0],2)
    p.flower(-9,-19,lilac[4],honey[1])
  }else if(look===4){
    p.poly([-11,-12,-10,-19,-6,-22,2,-23,9,-19,11,-14,6,-17,3,-19,1,-16,-4,-15,-7,-12,-8,-7],h,d)
    p.path([-10,-16,-4,-19,0,-21],k,2)
    p.path([-6,-15,-7,-12,-6,-8],d)
    p.path([3,-20,5,-20,9,-17],k)
    p.dot(-9,-14,blush[2],3,1)
  }else{
    p.poly([-10,-8,-13,-15,-9,-21,-4,-23,-6,-25,3,-24,9,-20,13,-15,8,-16,10,-12,4,-15,2,-18,-3,-14,-1,-17,-8,-14],h,d)
    p.path([-10,-16,-6,-21,0,-22,-6,-16],k,2)
    p.path([3,-21,7,-19,10,-15],k,2)
    p.line(-10,-15,-9,-10,d,2)
    p.dot(-8,-16,pine[0],3,1)
  }
  p.dot(-6,-20,l,3,1);p.dot(-3,-21,k,2,1)
}
