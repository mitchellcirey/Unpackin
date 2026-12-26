import { ink, cream, honey, pine, milk, birch, walnut, random } from './pixel.js'
import { A,B,T,themes,deck,rug,wall,corner,windowArt,mirror,poster,stringLight,hanging } from './room.js'
import { bed,nightstand,bookcase,dresser,desk,shelf,stool,contact } from './furniture.js'
import { plant,ivy,bookRow,stack } from './props.js'
import { itemFor } from './items.js'
const bedrooms=[
  ['bun','clock','books','photo','pothos'],
  ['braLilac','thongPeach','knit','braTeal','thongBlue','socks'],
  ['mug','headset','trinkets','journal','radio']
]
import { cabinet } from './kitchen.js'
import {area,box,drawChest,drawerAreas} from './layouts.js'
export function bedroom(){
  const chest=drawChest()
  return {
    title:'Seaside Bedroom',place:'Ch. 1',story:'My first night above the bakery. The ocean sounds just like the shell I used to hold to my ear.',
    boxes:[box(136,117,0,bedrooms[0],true,[38,32,31]),box(194,108,1,bedrooms[1],false,[39,32,34]),box(203,161,2,bedrooms[2],false,[34,29,26])],
    cabinets:[['Bookcase',10,3,64,24,29,true,1],['Nightstand',106,5,26,32,28,true,1,'wall']],
    solids:[[3,9,24,66],[34,2,82,34],[132,4,88,31],[163,46,26,25,31,24],[208,40,31,31,39,24],[4,104,34,30,33,24],[4,138,111,67,32,29]],
    areas:[
      area('seat','chair',165,48,22,20,31),area('caseTop','shelf',5,31,20,18,83),
      area('quilts','bed',47,141,36,60,31,32),area('foot','bed',83,142,27,59,33,32),
      area('night','nightstand',19,106,18,26,33,26),
      area('caseHigh','shelf',8,15,17,25,56,21),area('caseMid','shelf',8,43,17,24,31,21),
      area('vanity','dresser',56,6,56,27,48,23),
      area('work','desk',136,6,59,29,44,23,{block:[[136,6,14,11]]}),
      area('floating','shelf',150,1,40,15,96,23),
      ...drawerAreas(chest)
    ],chest,cat:[97,154,33],paint:paintBedroom
  }
}
function paintBedroom(level,add,image){
  const t=level.t
  add(3,p=>{
    windowArt(p,t,image,89,87,53,64,level.view)
    poster(p,184,56,24,33,1,true)
    stringLight(p,true,6,80,127,14)
    stringLight(p,false,2,123,128,10)
    mirror(p,74,84,t.wall)
    poster(p,107,60,19,29,1)
    poster(p,212,64,25,37,2)
    stringLight(p,false,146,199,78,4,true)
  })
  add(4,p=>{
    rug(p,143,111,76,t.rug)
    for(const pars of [[3,8,23,69],[36,4,78,30],[132,4,88,31],[165,48,25,24],[4,104,34,30],[5,139,108,64],[212,44,24,26]])contact(p,...pars)
  })
  add(10,p=>{
    bookcase(p,t,3,9)
    p.mirror(()=>cabinet(p,10,3,64,24,29,t.trim,birch,2))
    drawerAndDesk(p,t)
    shelf(p,t,128,96,80,16)
    hanging(p,82,129,25)
  })
  add(24,p=>{
    nightstand(p,t,4,104)
    stool(p,t,163,46)
    plant(p,...p.pt(225,57),14,2,milk)
  })
  add(29,p=>bed(p,t,5,139))
}
function drawerAndDesk(p,t){
  dresser(p,t,36,4)
  desk(p,t,132,4,88)
}
