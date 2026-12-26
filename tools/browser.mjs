import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import {writeFile,mkdir} from 'node:fs/promises'
import {build} from './build.mjs'
export async function launch(){
  const options=[
    process.env.PLAYWRIGHT_CHROME,
    chromium.executablePath(),
    join(process.env.USERPROFILE||'.','AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe'),
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/usr/bin/chromium'
  ]
  const executablePath=options.find(f=>f&&existsSync(f))
  return chromium.launch({executablePath,headless:true,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--use-angle=swiftshader']})
}
export async function prepare(){
  await mkdir('.cache',{recursive:true})
  await writeFile('.cache/check.html',await build({debug:true}))
  return pathToFileURL(join(process.cwd(),'.cache/check.html')).href
}
export async function testPage(browser,width=1366,height=800,url){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
  page.on('pageerror',e=>console.error(e.message,e.stack))
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.error(m.text())})
  await page.goto(url||await prepare())
  await page.waitForFunction(()=>window.game?.ready,null,{timeout:7000})
  await page.locator('#play').click()
  if(await page.locator('#savePlayer').isVisible())await page.locator('#savePlayer').click()
  return page
}
