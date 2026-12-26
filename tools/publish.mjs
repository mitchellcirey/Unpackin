import {build} from './build.mjs'
import {writeFile,readFile,mkdir,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {PNG} from 'pngjs'
const out='docs'
await mkdir(out,{recursive:true})
const html=(await build()).replace('</head>','<link rel="manifest" href="./game.webmanifest"><link rel="apple-touch-icon" href="./icon-192.png"><link rel="icon" href="./icon-192.png"></head>')
const hash=createHash('sha256').update(html).digest('hex').slice(0,12)
await writeFile(out+'/index.html',html)
await writeFile(out+'/sw.js',(await readFile('src/offline.js','utf8')).replace('LL_RELEASE',hash))
await writeFile(out+'/.nojekyll','')
const icons=[]
const pal={'.':'83c6bf',x:'583849',w:'fff2cd',y:'f8be70',c:'f58a75',b:'c05b61',o:'e69251',r:'de595b'}
const sprite=[
  '................','................','...xxx....xxx...',
  '..xyyyx..xyyyx..','.xyyyyxxxx yyyyx.'.replace(' ',''),'.xwwwwxxxxwwwwx.',
  '..xxxxxxxxxxxx..','..xyyyxwwxyyyx..','..xyyyxwwxyyyx..',
  '..xyyyrwwryyyx..','..xyyrrrrrryyx..','..xyyyrrrryyyx..','..xoooorroooox..',
  '..xxxxxxxxxxxx..','................','................']
for(const n of [192,512]){
  const img=new PNG({width:n,height:n})
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const col=pal[sprite[Math.floor(16*y/n)][Math.floor(16*x/n)]]||pal['.']
    img.data.writeUInt32BE(parseInt(col+'ff',16),4*(y*n+x))
  }
  const src='icon-'+n+'.png'
  await writeFile(out+'/'+src,PNG.sync.write(img))
  icons.push({src,sizes:n+'x'+n,type:'image/png'})
}
await writeFile(out+'/game.webmanifest',JSON.stringify({name:'Little Landing',short_name:'Little Landing',display:'standalone',scope:'./',start_url:'./',theme_color:'#8ccdc8',background_color:'#9ccfc9',icons},null,2))
console.log('Built web release',hash)
