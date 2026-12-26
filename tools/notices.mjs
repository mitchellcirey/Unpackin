import {readFile,readdir,writeFile} from 'node:fs/promises'
const seen=new Set()
let text='# Libraries and fonts\n\nThe licenses below cover the named dependencies in Little Landing.\n'
async function add(name){
  if(seen.has(name))return
  seen.add(name)
  const dir='node_modules/'+name+'/'
  const info=JSON.parse(await readFile(dir+'package.json','utf8'))
  const file=(await readdir(dir)).find(f=>/^licen[sc]e(\..*)?$/i.test(f))
  if(!file)console.log('License note needed:',name,info.license)
  const note=file?await readFile(dir+file,'utf8'):info.license
  text+='\n## '+name+' '+info.version+'\n\n'+note.trim()+'\n'
  for(const child of Object.keys(info.dependencies||{}))await add(child)
}
for(const name of Object.keys(JSON.parse(await readFile('package.json','utf8')).dependencies))await add(name)
await writeFile('NOTICES.md',text)
