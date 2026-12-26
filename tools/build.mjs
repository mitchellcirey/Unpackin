import { build as bundle } from 'esbuild'
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
const root=fileURLToPath(new URL('..',import.meta.url))
process.chdir(root)
async function uri(name,type){
  return 'data:'+type+';base64,'+(await readFile(name)).toString('base64')
}
export async function build({debug=false}={}){
  const result=await bundle({entryPoints:['src/main.js'],format:'iife',target:'es2021',bundle:true,write:false,minify:!debug,legalComments:'inline',define:{DEBUG:debug?'true':'false'}})
  const src=result.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')
  const files={}
  for(const s of await readdir('assets/sounds'))if(s.endsWith('.mp3'))files[s.slice(0,-4)]=await uri('assets/sounds/'+s,'audio/mpeg')
  files.window=await uri('assets/harbor.png','image/png')
  const css=(await readFile('src/style.css','utf8'))
    .replaceAll('jersey.woff2',await uri('node_modules/@fontsource/jersey-10/files/jersey-10-latin-400-normal.woff2','font/woff2'))
    .replaceAll('pixelify.woff2',await uri('node_modules/@fontsource/pixelify-sans/files/pixelify-sans-latin-600-normal.woff2','font/woff2'))
  const licenses=(await readFile('NOTICES.md','utf8')).replaceAll('--','- -')
  const html=(await readFile('src/index.html','utf8')).replace('</body>',()=>'<!--\n'+licenses+'\n-->\n</body>').replace('/*css*/',()=>css).replace('/*assets*/',()=>JSON.stringify(files)).replace('/*game*/',()=>src)
  return html
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
  await mkdir('dist',{recursive:true})
  const name=process.argv[2]||'Little Landing.html'
  const out=await build()
  await writeFile('dist/'+name,out)
  console.log('Built',name,Math.ceil(out.length/1024),'KiB')
}
