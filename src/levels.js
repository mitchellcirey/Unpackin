import {deck,wall,corner} from './room.js'
export {chapters,makeLevel} from './campaign.js'
export function roomArt(level,add,image){
  const t=level.t
  add(0,p=>deck(p,t,level.seed,level.tile),'floor')
  if(!level.outdoor){
    add(1,p=>wall(p,t,true),'left')
    add(1,p=>wall(p,t,false),'right')
    add(2,p=>corner(p,t))
  }
  level.paint(level,add,image)
}
