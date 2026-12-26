import {createServer} from 'node:http'
import {build} from './build.mjs'
const port=Number(process.env.PORT||4173)
createServer(async(req,res)=>{
  if(req.url.split('?')[0]!=='/'){res.writeHead(404);res.end();return}
  try{
    const html=await build({debug:process.env.DEBUG_GAME==='1'})
    res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'})
    res.end(html)
  }catch(e){console.error(e);res.writeHead(500);res.end('Game build failed. Check the terminal.')}
}).listen(port,'127.0.0.1',()=>console.log('Little Landing    http://127.0.0.1:'+port+'/'))
