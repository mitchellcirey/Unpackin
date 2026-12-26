import {launch,testPage} from './browser.mjs'
const b=await launch()
try{
  const page=await testPage(b,+(process.argv[2]||1366),+(process.argv[3]||800))
  if(process.argv[4])await page.evaluate(i=>game.load(+i),process.argv[4])
  console.log(await page.evaluate(()=>[!!game.stage.gl,game.stage.gl?.info.render]))
  await page.screenshot({path:'.cache/new.png'})
}finally{await b.close()}
