import {ink,dark,cream,white,honey,birch,oak,walnut,blush,milk,lilac,pine,blue} from './pixel.js'

// Palette order is stable so the six original saves keep their hair and skin tones.
export const looks=[
  {name:'Chestnut waves',skin:'#ffdaac',shade:'#df906d',pink:'#f78b71',deep:'#613446',hair:'#99493e',shine:'#d67944',glow:'#f4a254',eyes:'#437564'},
  {name:'Curly topknot',skin:'#be7451',shade:'#854045',pink:'#dd7159',deep:'#342637',hair:'#4f3446',shine:'#704252',glow:'#9a6451',eyes:'#633741'},
  {name:'Honey bob',skin:'#ffdfba',shade:'#e89878',pink:'#f58f7f',deep:'#9b5046',hair:'#e89242',shine:'#ffc855',glow:'#fff093',eyes:'#476593'},
  {name:'Midnight curls',skin:'#e4a06e',shade:'#ac5d54',pink:'#db6a62',deep:'#382336',hair:'#573049',shine:'#7e455b',glow:'#b76568',eyes:'#633349'},
  {name:'High ponytail',skin:'#f9c999',shade:'#d7826e',pink:'#f47a6d',deep:'#30243b',hair:'#3f344b',shine:'#58516e',glow:'#85769c',eyes:'#543347'},
  {name:'Copper crop',skin:'#f4b888',shade:'#cc6d5b',pink:'#eb7762',deep:'#753040',hair:'#bc4837',shine:'#ed7640',glow:'#ffb852',eyes:'#3a716a'}
]
const indigo=['#7db9d6','#4887b0','#38638e','#283e64','#a1d6e0']
const sage=['#89c3a0','#519981','#367267','#304858','#b5e2ab']
const petal=['#ffa49a','#ed706e','#c64758','#823552','#ffd1a8']
const iris=['#dcaefa','#ab78d0','#764fa0','#503b6d','#f6ddfa']
const plum=['#896188','#57446e','#413453','#322942','#ae8ea1']
const marine=['#4eabad','#247f89','#235770','#303551','#8dd8c7']
const spice=['#ff9554','#d85a3d','#ac3b39','#712944','#ffc778']
const moss=['#aab877','#708547','#4d6446','#37404a','#cddb85']
const sand=['#fff7da','#ffebbf','#eeb388','#964e59','#fffef0']
export const outfits=[
  {name:'Honey knit',detail:'Cable-knit top, belted jeans and sneakers',top:honey,leg:indigo,shoe:milk,sleeve:7,boot:0},
  {name:'Sage jumpsuit',detail:'Belted jumpsuit and lace-up boots',top:sage,leg:sage,shoe:walnut,sleeve:10,boot:3},
  {name:'Rose dress',detail:'Floral dress and ankle-strap shoes',top:petal,leg:petal,shoe:blush,sleeve:5,skirt:18,boot:0},
  {name:'Lilac cardigan',detail:'Lavender cardigan, ivory tee and plum trousers',top:iris,leg:plum,shoe:milk,sleeve:18,boot:0},
  {name:'Sailor stripes',detail:'Striped tee, button-front skirt and red sneakers',top:sand,leg:marine,shoe:blush,sleeve:7,skirt:15,boot:1},
  {name:'Copper plaid',detail:'Checked overshirt, cargo pants and boots',top:spice,leg:moss,shoe:walnut,sleeve:11,boot:4}
]

// Limbs are jointed at shoulder, elbow, hip and knee. Tapering a section
// between two joints keeps boots, cuffs and seams attached through each step.
export function section(p,a,b,wa,wb,color,edge=ink){
  const dx=b[0]-a[0],dy=b[1]-a[1],r=Math.hypot(dx,dy)||1
  const u=-dy/r,v=dx/r
  const tip=(q,w)=>[q[0]+w*u,q[1]+w*v]
  p.poly([...tip(a,wa),...tip(b,wb),...tip(b,-wb),...tip(a,-wa)],color,edge)
}
export function stitch(p,a,b,color,width=1){
  const k=Math.floor(width/2)
  p.line(a[0]-k,a[1]-k,b[0]-k,b[1]-k,color,width)
}

export function legs(p,model){
  const {fit,out,s,back,side,cycle,bend,hip,heel,effort}=model
  const P=fit.leg,S=fit.shoe
  const stride=side?8:2
  for(const i of [1,-1]){
    const forward=i*cycle,near=i===-1
    const origin=[i*(side?3:4),hip+3]
    const ankleX=i*(side?3:5)+forward*stride+(bend?(near?-4:1)*effort:0)
    const ankleY=-5+(side&&!near?-2:0)-Math.max(0,-i*heel)*4+(back?-1:1)*forward*2
    const kneeX=(origin[0]+ankleX)/2+Math.max(0,-i*heel)*3,kneeY=(hip+ankleY)/2
    const ankle=[ankleX,ankleY],knee=[bend?kneeX+((near?5:11)-kneeX)*effort:kneeX,bend?kneeY+(-14-kneeY)*effort:kneeY]
    const hem=fit.skirt?2.1:out===3?2.5:out===0?4.6:3.7
    const color=fit.skirt?s.skin:near?P[1]:P[2]
    // A small overlap at the knee avoids split outlines at the passing pose.
    section(p,origin,knee,5,fit.skirt?3:4,color)
    section(p,knee,ankle,fit.skirt?3:3.8,hem,color)
    p.oval(...knee,fit.skirt?2:3,2,color)
    if(fit.skirt){
      stitch(p,[knee[0]+1,knee[1]],[ankleX+1,ankleY],s.shade,1)
      if(out===2){
        p.rect(ankleX-3,ankleY-2,7,2,S[2],ink)
        p.dot(ankleX,ankleY-2,honey[0],2,1)
      }else p.round(ankleX-3,ankleY-4,7,6,milk[0],ink,1)
    }else{
      stitch(p,[origin[0]-1,origin[1]],[knee[0]-1,knee[1]],near?P[0]:P[1],2)
      stitch(p,[knee[0]-1,knee[1]],[ankleX-1,ankleY],near?P[0]:P[1])
      if(out===5){
        p.round(knee[0]-4,knee[1]-6,8,6,P[2],P[3],1)
        p.dot(knee[0]-3,knee[1]-5,P[0],6,2);p.dot(knee[0],knee[1]-4,honey[0])
      }
      if(out===1||out===0)p.round(ankleX-4,ankleY-3-fit.boot,9,4,P[0],P[3],1)
    }
    p.at(ankleX,ankleY,()=>{
      const dx=side?2:i
      const w=side?11:9
      if(fit.boot)p.round(-3,-fit.boot,7,fit.boot+5,S[2],ink,1)
      p.round(dx-Math.floor(w/2),0,w,6,S[1],ink,2)
      p.dot(dx-Math.floor(w/2)+1,4,fit.boot?S[3]:cream,w-2,1)
      if(!back||side){
        p.rect(dx-2,1,5,2,S[0]);p.dot(dx+1,1,S[4],2,1)
        if(!fit.skirt)p.dot(0,0,cream,3,1)
      }
    })
  }
  if(!fit.skirt){
    p.poly([-7,hip-3,7,hip-3,10,hip+5,7,hip+9,0,hip+7,-8,hip+9,-10,hip+4],P[1],P[3])
    p.path([-8,hip+3,-5,hip+6,-3,hip+6],P[0])
    p.path([6,hip+2,8,hip+6,9,hip+5,8,hip+2],P[2])
    if(back)for(let i of [-1,1])p.path([i*2,hip+2,i*2,hip+6,i*5,hip+7,i*7,hip+3],P[3])
    else p.line(side?3:0,hip+1,side?3:0,hip+5,P[3])
  }else{
    const sway=cycle*1.5,tail=hip+fit.skirt-(bend?5*effort:0),edge=out===2?16:14
    const l=-edge+sway+(bend?4*effort:0),r=edge+sway+(bend?5*effort:0)
    p.poly([-8,hip-3,8,hip-3,r,tail-3,r-2,tail,3+sway,tail+2,-6+sway,tail+1,l,tail-1],P[1],ink)
    p.poly([3,hip,8,hip-2,r-1,tail-3,r-2,tail-1,7+sway,tail+1],P[2])
    p.poly([-6,hip-1,-3,hip-1,-4+sway,tail,l+2,tail-2],P[0])
    for(const i of [-1,1])p.line(i*4,hip+4,i*7+sway,tail-1,P[2])
    p.path([l+1,tail-2,-5+sway,tail,3+sway,tail+1,r-2,tail-1],out===2?P[4]:P[0])
    if(out===2){
      for(const [u,v] of [[-8,7],[1,4],[6,8],[-1,11],[-9,13],[9,14]])if(hip+v<tail-1)p.flower(u+sway,hip+v,cream,honey[1])
    }else if(!back){
      p.line(2,hip,3+sway,tail,P[3])
      for(let j=2;j<tail-hip;j+=4)p.dot(2,hip+j,honey[0],2,1)
    }
  }
}

export function torso(p,m){
  const {fit,out,s,side,back}=m
  const T=fit.top,B=fit.leg
  const offset=!side?0:back?-1:2
  const chest=side&&!back?13:10
  const jacket=out===3||out===5
  const neck=out===0||out===1||out===2?5:3
  // Shoulder seams, a fitted ribcage, the curve under the fabric, then the waistband.
  p.poly([-10,2,-5,0,5,0,10,2,chest,8,chest-1,11,8,14,8,17,10,19,-10,19,-8,15,-10,10],T[1],ink)
  p.poly([-9,3,-6,1,-2,2,-3,9,-7,13,-8,9],T[0])
  p.poly([8,2,chest-1,8,chest-2,10,7,14,8,17,4,17,6,11],T[2])
  if(!back){
    const P=jacket?sand:T
    if(jacket)p.poly([-5,1,5,1,offset+6,8,offset+5,16,offset-5,16,offset-5,9],P[1],T[3])
    const right=jacket?offset+5:chest-1,left=jacket?offset-4:-8
    p.poly([left,6,offset-2,4,right-2,5,right,8,right-1,10,offset,11,left+1,10],P[0])
    p.path([left,9,left+2,11,offset-2,12,offset+1,11,offset+3,12,right-1,11,right,9],P[2])
    p.path([left+1,9,offset-3,10,offset-1,9],P[1])
    p.line(offset+1,9,offset+2,10,P[1])
    p.path([left+2,7,offset-3,6,offset-1,7],P[4])
    p.line(offset+2,6,right-2,7,P[4])
    p.line(offset-3,14,offset+3,15,P[2])
    p.poly([offset-4,0,offset+4,0,offset+3,neck-2,offset,neck,offset-4,neck-2],s.skin,P[3])
    if(out===0){
      p.path([-5,1,offset,6,6,1],cream,1)
      for(const x of [-5,-2,1,4])p.line(x,13,x,16,T[1])
      p.line(-6,15,5,16,cream)
      p.dot(offset,6,ink,1,2);p.dot(offset,7,white,2,1)
    }
    if(out===1){
      p.poly([-6,1,-3,0,offset,5,-4,7],T[0],T[3])
      p.poly([6,1,4,0,offset,5,6,6],T[0],T[3])
      p.line(offset,6,offset,16,T[3])
      for(let i=7;i<16;i+=4)p.dot(offset,i,honey[0],2,1)
      p.round(-7,7,6,5,T[1],T[3],1);p.dot(-6,8,T[4],4,1)
    }
    if(out===2){
      p.path([-6,2,offset-2,5,offset+3,5,7,2],cream,1)
      p.flower(-5,8,white,honey[1],1);p.flower(5,12,cream,honey[1],1)
    }
    if(jacket)for(const i of [-1,1]){
      p.poly([i*9,2,i*5,0,offset+i*4,12,offset+i*5,20,i*10,21,i*8,13],T[1],T[3])
      p.path([i*7,1,offset+i*4,11,offset+i*5,19],T[0],2)
      if(out===3){
        p.line(i*8,16,i*6,16,T[4]);p.dot(i*8,17,T[2],2)
        if(i<0)for(let j=7;j<=18;j+=5)p.dot(offset+i*5,j,honey[0])
      }else{
        for(let j=5;j<=19;j+=4)p.line(i*9,j,offset+i*5,j,T[3])
        p.line(i*7,4,i*8,19,T[0])
        p.poly([i*6,0,i*9,3,i*5,7],T[0],T[3])
      }
    }
  }else{
    p.path([-8,4,-1,6,8,4],T[2])
    p.path([-7,13,0,15,7,13],T[2])
    if(out===5){
      for(let i=-6;i<=6;i+=4)p.line(i,2,i,16,T[3])
      for(let j=4;j<=16;j+=4)p.line(-8,j,8,j,T[3])
    }
  }
  if(out===4){
    for(const y of [5,9,13])p.path([-8,y,-2,y+1,5,y+1,y===9?chest-1:8,y],marine[3],2)
    if(!back){
      p.path([-6,1,offset,4,6,1],blush[2],2)
      p.poly([offset,4,offset+4,8,offset+1,9],blush[2],blush[3])
    }
  }
  const belt=out===2?petal:out===4?marine:out===0?walnut:out===1?sage:B
  const bw=jacket?4:8
  p.rect(-bw,16,bw*2+1,4,belt[2],belt[3])
  p.dot(-bw+1,17,belt[0],bw*2-2,1)
  if(!back&&out!==2)p.rect(offset-2,16,5,4,honey[0],belt[3])
  if(out===2)p.flower(back?0:-5,18,cream,honey[1],2)
  if(out===1){
    p.path([-5,18,-7,22,-5,25],T[3],2)
    p.line(-5,19,-3,22,T[0],2)
  }
}
