import {Pen,ink,cream,white,oak,blush,pine,honey,dark,blue,milk} from './pixel.js'
function icon(n){
  let p=new Pen(24,24)
  const line=(a,col=ink,w=2)=>p.path(a,col,w)
  switch(n){
    case 'house':
      p.rect(4,10,16,12,cream,ink)
      p.rect(15,3,4,8,oak[1],ink)
      p.poly([1,12,11,2,13,2,22,11,22,13,19,13,12,6,5,13,1,13],blush[1],ink)
      line([4,11,12,3,19,10],blush[0],1)
      p.rect(8,13,6,9,oak[1],ink)
      p.rect(15,14,4,5,pine[0],ink)
      p.dot(12,18,honey[0]);p.heart(12,10,blush[2])
      for(const x of [3,21])p.oval(x,19,2,3,pine[1],ink)
      break
    case 'medal':
      p.poly([2,2,9,2,18,13,11,15],blush[1],ink)
      p.poly([15,2,22,2,14,15,7,13],blush[1],ink)
      p.oval(12,15,8,8,honey[1],ink)
      p.oval(12,15,6,6,honey[0],honey[2])
      p.star(12,15,honey[2],5)
      p.star(11,14,cream,3)
      break
    case 'friends':
      for(const [x,y,P] of [[16,11,pine],[7,13,blush]]){
        p.round(x-6,y+1,13,9,P[1],ink,3)
        p.oval(x,y-3,5,5,P[0],ink)
        p.dot(x-2,y-4,ink,1,2);p.dot(x+2,y-4,ink,1,2)
        p.dot(x-1,y-1,P[2],3,1)
      }
      p.heart(6,4,blush[2]);break
    case 'album':
      p.round(4,3,17,19,blush[2],ink,2)
      p.round(4,1,17,19,pine[1],ink,2)
      p.dot(6,2,pine[0],13,2)
      p.rect(8,5,10,10,cream,ink)
      p.heart(13,10,blush[2])
      for(let i of [5,9,13,17])p.rect(2,i,5,2,ink)
      p.poly([14,16,18,16,18,22,16,20,14,22],honey[1],ink)
      break
    case 'radio':
      p.poly([7,5,20,1,20,17,17,18,17,7,10,9,10,20,7,20],blush[1],ink)
      for(let i of [0,10]){p.oval(6+i,19-i*.3,4,3,blush[2],ink);p.dot(4+i,18-i*.3,blush[0],4,2)}
      p.line(9,6,18,3,cream,1)
      p.star(4,6,honey[2],3)
      break
    case 'settings':
      for(let r of [9,7])for(let i=0;i<8;i++){
        let s=r===9?6:5
        p.round(12+Math.cos(i*Math.PI/4)*(r-1)-s/2,12+Math.sin(i*Math.PI/4)*(r-1)-s/2,s,s,r===9?ink:blue[1],null,1)
      }
      p.oval(12,12,9,9,blue[0],ink)
      p.oval(12,13,8,7,blue[1])
      p.oval(12,12,5,5,cream,ink)
      p.oval(12,12,4,4,cream,dark)
      p.dot(7,6,white,3,1);break
    case 'hint':
      p.oval(12,10,7,8,honey[1],ink)
      p.oval(11,9,5,6,honey[0])
      p.dot(8,6,white,3,2)
      p.rect(9,16,7,6,pine[1],ink)
      p.dot(10,17,cream,5,1)
      line([10,10,12,13,14,10],honey[2],1)
      p.dot(1,9,oak[2],2,2);p.dot(21,9,oak[2],2,2)
      line([3,2,5,4],oak[2]);line([20,2,18,4],oak[2])
      break
    case 'undo':
    case 'redo':{
      const a=[2,10,10,2,10,7,15,7,19,9,22,13,22,18,20,21,19,17,17,14,14,13,10,13,10,18]
      p.poly(n==='undo'?a:a.map((v,i)=>i%2?v:24-v),pine[1],ink)
      line(n==='undo'?[6,9,9,6]:[18,9,15,6],pine[0],1);break}
    case 'rotate':
      line([4,11,5,7,9,4,15,4,19,8,19,11],ink,3)
      p.poly([14,9,23,7,20,15],pine[1],ink)
      line([18,15,14,19,8,19,4,15],ink,3)
      p.poly([0,16,5,10,10,17],pine[1],ink)
      break
    case 'reset':
      p.oval(10,10,8,8,pine[0],ink);p.oval(10,10,6,6,cream,ink)
      line([16,16,21,21],ink,3);line([7,10,12,10]);break
    case 'minus':
    case 'plus':
      p.round(4,10,16,4,ink,null,1)
      if(n==='plus')p.round(10,4,4,16,ink,null,1)
      break
    case 'close':
      line([5,5,16,16],ink,3);line([5,16,16,5],ink,3);break
    case 'camera':
      p.round(2,6,20,15,pine[1],ink,2);p.rect(7,3,9,5,pine[0],ink)
      p.oval(12,13,6,6,cream,ink);p.oval(12,13,4,4,blue[2],ink)
      p.dot(10,11,white,2);p.dot(18,8,honey[0],2);break
    case 'next':
      p.poly([3,9,13,9,13,3,22,12,13,21,13,15,3,15],cream,ink);break
    case 'cabinet':
      p.rect(2,2,20,20,oak[1],ink)
      for(const x of [3,12]){
        p.rect(x,5,9,15,pine[1],ink)
        p.rect(x+2,7,5,11,pine[0],pine[2])
        p.oval(x===3?9:14,12,1,2,honey[0],ink)
      }
      p.rect(1,1,22,4,oak[0],ink)
      p.rect(3,21,3,2,ink);p.rect(18,21,3,2,ink);break
    case 'box':
      p.rect(3,8,18,14,oak[1],ink);p.poly([3,8,0,3,8,3,12,8,16,3,23,3,20,8],oak[0],ink)
      p.rect(10,9,4,5,cream);p.heart(12,16,blush[2]);break
  }
  return p.c
}
export function decorate(root=document){
  for(const e of root.querySelectorAll('[data-icon]')){
    if(e.querySelector('canvas'))continue
    const c=icon(e.dataset.icon)
    c.setAttribute('aria-hidden','true')
    e.prepend(c)
  }
}
