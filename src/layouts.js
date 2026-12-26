export function box(x,z,style,items,open=false,size=[36,31,30]){
  return {x,z,style,items,open,size}
}
export function area(key,tag,x,z,w,d,h,layer=20,extra={}){
  return {key,tag,x,z,w,d,h,layer,...extra}
}
export function drawChest(x=36,z=4,w=78){
  return {x:x+3,z:z+30,w:w-6,h:44,depth:29}
}
export function drawerAreas(c){
  return Array.from({length:3},(_,i)=>area('drawer'+i,'drawer',c.x+3,c.z+2,c.w-6,25,35-i*12,42,{index:i}))
}

export function packs(groups,spots){
  return groups.map((b,i)=>box(...spots[i].slice(0,2),i,b,i===0,spots[i][2]||[[36,31,32],[35,30,30],[31,28,26],[30,30,27]][i%4]))
}
export function collection(name,ids){
  return {name,ids:ids.split(' ')}
}
