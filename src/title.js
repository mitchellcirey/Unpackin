import {Pen,ink,cream,white,dark,blush,honey,pine,green} from './pixel.js'
const letters={
 L:['11000','11000','11000','11000','11000','11001','11111'],
 i:['11','..','11','11','11','11','11'],
 t:['.1..','11..','1111','11..','11..','11.1','.11.'],
 l:['11','11','11','11','11','11','11'],
 e:['.....','.....','.111.','11.11','11111','11...','.1111'],
 a:['.....','.....','1111.','...11','.1111','11.11','.1111'],
 n:['.....','.....','1111.','11.11','11.11','11.11','11.11'],
 d:['...11','...11','.1111','11.11','11.11','11.11','.1111'],
 g:['.....','.....','.1111','11.11','11.11','11.11','.1111','...11','.111.']
}
function lettersArt(){
  const p=new Pen(149,78)
  const points=[]
  for(const [word,x0,y0] of [['Little',21,6],['Landing',14,34]]){
    let x=x0
    for(const char of word){
      const a=letters[char]
      for(let j=0;j<a.length;j++)for(let i=0;i<a[j].length;i++)if(a[j][i]==='1'){
        points.push([x+i*3,y0+j*3,j,!a[j+1]||a[j+1][i]!== '1'])
      }
      x+=(a[0].length+1)*3
    }
  }
  p.fade(.29,()=>{for(const [x,y] of points)p.round(x-3,y+4,9,10,dark,null,2)})
  for(const [offset,r,col] of [[4,3,ink],[0,3,ink],[3,1,blush[2]],[2,1,blush[1]],[0,1,ink]]){
    for(const [x,y] of points)p.round(x-r,y-r+offset,3+r*2,3+r*2,col,null,r===3?2:0)
  }
  for(const [x,y,j,last] of points){
    p.dot(x,y,y<30?cream:j<3?'#ffdf85':'#ffca6a',3)
    if(j===0||j===2)p.dot(x,y,y<30?white:'#ffedaa',3,1)
    if(last)p.dot(x,y+2,y<30?'#ffcf92':'#f8955b',3,1)
  }
  return p.c
}
let words,animated
export function drawTitle(t=0){
  words??=lettersArt()
  const p=animated??=new Pen(149,78)
  p.clear();p.blit(words,0,0)
  const pop=Math.max(0,Math.sin(t*2.5))**5
  p.at(119,21+2*pop,()=>{
    p.poly([-9,-5,0,-1,8,-7,8,4,0,10,-9,6],honey[1],ink)
    p.poly([-9,-5,-15,-11,-6,-12,0,-5,7,-13,15,-12,8,-6,0,-1],honey[0],ink)
    p.poly([-9,-5,-2,-8,8,-6,0,-1],dark,ink)
    p.poly([-9,-5,0,-1,-5,2,-14,-2],cream,ink)
    p.poly([0,-1,8,-6,13,-4,5,1],honey[0],ink)
    p.line(0,0,0,10,ink)
    p.line(-7,4,-1,7,blush[2])
    p.line(-2,-6,0,-16,ink,2)
    p.oval(-5,-16,5,3,green[1],ink)
    p.oval(4,-19,5,3,green[0],ink)
    p.line(-1,-14,-6,-17,green[3])
    p.line(1,-16,6,-20,green[3])
  })
  for(const [x,y,r] of [[14,20,4],[22,8,2],[134,34,4],[143,44,3],[8,58,3]]){
    const s=Math.max(1,r+Math.round(Math.sin(3*t+x)))
    p.star(x,y,ink,s+1);p.star(x,y,white,s)
  }
  p.heart(66,67-pop*2,blush[2])
  const x=(t*53)%330-36
  if(x>0&&x<138)p.fade(.48,()=>{
    p.g.globalCompositeOperation='source-atop'
    p.line(x,1,x-13,60,white,2)
    p.line(x+4,1,x-9,60,white)
  })
  for(let i=0;i<2;i++)p.line(i?74:26,67,i?109:58,cream)
  p.c.id='logo'
  p.c.setAttribute('role','img');p.c.setAttribute('aria-label','Little Landing')
  return p.c
}
