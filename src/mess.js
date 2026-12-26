import { Pen,trim,random,cream,white,ink,dark,green,pine,blush,blue,walnut,oak,lilac,honey } from './pixel.js'
const labels={coffee:'Wipe up coffee', water:'Mop up water', paint:'Wipe up paint', flour:'Sweep up flour', leaf:'Pick up leaves', scrap:'Recycle paper', paw:'Wipe paw prints', dust:'Sweep up dust', bits:'Sweep up crumbs', confetti:'Sweep up confetti', wrapper:'Bin the wrapper',soil:'Sweep up soil',yarn:'Untangle thread'}
export const messLabel=k=>labels[k]||'Clean up'
export function litter(kind,seed){
  const p=new Pen(64,46,32,26)
  const r=random(seed)
  switch(kind){
    case 'coffee':case 'water':case 'paint':{
      const colors=kind==='coffee'?['#b46b4a','#703d40','#e39e69']:kind==='water'?['#6bbacf','#426c93','#e9fff0']:[['#cf6798','#704d8e','#ffcf9d'],['#7771c8','#524e96','#eabbeb'],['#ea9469','#a64a55','#ffce72']][seed%3]
      const a=[[-6,-1,10,5],[1,1,11,6],[8,-4,6,4],[-10,2,8,4],[16,2,2,1],[-7,-8,2,2]]
      p.fade(.85,()=>{
        for(const [x,y,u,v] of a)p.oval(x,y+1,u+1,v+1,colors[1])
        for(const [x,y,u,v] of a)p.oval(x,y,u,v,colors[0])
        p.path([-12,3,-7,4,-5,3],colors[2])
        p.path([4,-4,10,-5],colors[2]);p.dot(7,1,colors[2],3,1)
        p.dot(-12,-3,colors[2],5,1)
      })
      break
    }
    case 'leaf':{
      for(const [x,y,Q] of [[-9,0,green],[2,1,honey],[9,-6,blush]]){
        p.poly([x-5,y-3,x-3,y-6,x+3,y-6,x+7,y-3,x+4,y,x,y+1],Q[1],Q[3])
        p.line(x-8,y+2,x+4,y-4,Q[3])
        p.line(x-2,y-3,x,y-5,Q[0])
      }
      break
    }
    case 'scrap':{
      p.oval(0,0,11,4,'#884953')
      p.poly([-10,-6,-6,-11,0,-10,4,-14,9,-9,7,-5,10,-1,3,3,-4,2,-10,-1],cream,ink)
      p.poly([-9,-6,-4,-8,0,0,4,-8,9,-10,6,-4,8,0,3,2,-4,1],'#c18e87')
      p.path([-5,-5,2,-10,0,-4,6,-3],white,2)
      p.path([6,0,1,-2,3,-7,-4,-9],dark)
      p.line(-8,-3,-4,-1,white);break
    }
    case 'paw':{
      for(const [x,y] of [[-9,-4],[7,3]]){
        p.oval(x,y,5,3,'#884947')
        for(let k=0;k<3;k++)p.oval(x-4+k*4,y-6+Math.abs(1-k),1,1,'#663947')
      }
      break
    }
    case 'dust':{
      for(let j=0;j<12;j++){
        const x=(r()-.5)*18,y=-r()*8
        p.oval(x,y,4,3,'#ae9096','#795a75')
        p.dot(x-2,y-2,'#dfc7b5',3,1)
      }
      p.path([-18,-5,-14,-6,-12,-4,-3,-7,-2,-2,7,-6,13,-5,15,-7],dark)
      p.dot(-15,0,dark,2);p.dot(12,2,walnut[2],3,2);break
    }
    case 'wrapper':{
      p.poly([-8,-7,-15,-11,-14,-3,-16,1,-6,-3,8,-1,15,4,14,-7,8,-5],honey[0],ink)
      p.round(-8,-11,17,12,blush[1],ink,3)
      p.line(-5,-9,-5,-2,blush[0],2)
      p.line(5,-9,5,-2,blush[2],2)
      p.heart(0,-4,cream);break
    }
    case 'yarn':{
      p.path([-15,-5,-10,-1,2,-10,6,-8,4,-3,-6,-8,-2,-10,9,-2,13,-4,17,-1],blush[2],2)
      p.oval(-6,-3,6,5,lilac[1],lilac[3]);p.path([-9,-6,-3,-5,-10,-2,-3,0],lilac[3])
      break
    }
    default:{
      const cols=kind==='flour'?[white,cream,'#fffce5']:kind==='confetti'?[pine[2],blush[2],blue[2],honey[1],lilac[2]]:kind==='soil'?[ink,walnut[2],walnut[3]]:[walnut[2],oak[1],honey[0]]
      if(kind==='flour'||kind==='soil')p.oval(0,0,9,4,cols[0],kind==='flour'?oak[2]:dark)
      for(let i=0;i<21;i++){
        const x=(r()-.5)*32,y=(r()-.5)*14,w=2+r()*2
        p.line(x,y,x+w*(i%2?1:-1),y+w*.5,kind==='flour'?oak[2]:dark,2)
        p.line(x,y-1,x+w*(i%2?1:-1),y-1+w*.5,cols[i%cols.length],2)
      }
    }
  }
  return trim(p)
}
export function scrubFx(p,u,v,now,kind){
  const n=Math.sin(now/65)
  if(['water','paint','coffee','paw'].includes(kind)){
    p.round(u-11+n*4,v-10,22,11,honey[1],ink,2)
    p.round(u-11+n*4,v-12,22,7,honey[0],ink,2)
    for(let j=0;j<4;j++)p.oval(u+Math.cos(j*3)*12,v-Math.sin(now/150+j)*6-5,2,2,pine[0],white)
  }else{
    p.line(u-4,v-7,u+9+n*6,v-23,ink,4)
    p.line(u-3,v-6,u+10+n*6,v-22,oak[0],2)
    p.poly([u-14,v-1,u-7,v-10,u,v-7,u+3,v+2,u-6,v+3],honey[0],ink)
    p.line(u-8,v-8,u+1,v-5,blush[2],2)
  }
}
