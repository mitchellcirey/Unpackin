import { Peer } from 'peerjs'
import { qrMatrix } from './qr.js'
import { awardIcon } from './awards.js'
const $=id=>document.getElementById(id)
const base='https://mitchellcirey.github.io/Unpackin/'
const avatars=['bun','bear','pothos','clock','kettle','mug','cookies','books']
export const cleanName=n=>typeof n==='string'?Array.from(n.normalize('NFC').replace(/[^\p{L}\p{N} _.'-]/gu,'').trim()).slice(0,20).join(''):''
const tag='littlelanding-'
const uuid=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('')
export function profile(g){
  const {id,name,avatar}=g.save.profile
  const a=g.save.stats
  return {id,name,avatar,rooms:a.totals.finished,awards:Object.keys(a.won).length}
}
export function encoded(card){
  const packed=new TextEncoder().encode(JSON.stringify(card))
  return btoa(String.fromCharCode(...packed)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
export function decodeCard(input){
  try{
    if(typeof input!=='string'||input.length>1200)return null
    const s=input.trim().split('#friend=').at(-1)
    const raw=Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
    const {id,name,avatar,rooms,awards}=JSON.parse(new TextDecoder().decode(raw))
    if(typeof id!=='string'||!/^[0-9a-f]{24}$/.test(id)||!cleanName(name))return null
    if(![avatar,rooms,awards].every(n=>Number.isSafeInteger(n)&&n>=0&&n<1e7)||avatar>=avatars.length||awards>100)return null
    return {id,name:cleanName(name),avatar,rooms,awards}
  }catch{return null}
}
function inviteURL(g){
  const url=location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'?location.origin+location.pathname:base
  return url+'#friend='+encoded(profile(g))
}
function setMessage(text){const el=$('friendNote');if(el)el.textContent=text}
const find=(g,id)=>g.save.friends.find(f=>f.id===id)
const totals=c=>c.rooms+(c.rooms===1?' room':' rooms')+'  ·  '+c.awards+(c.awards===1?' award':' awards')
function cardRow(c,subtitle){
  const row=document.createElement('div')
  row.className='pal'
  row.append(awardIcon(avatars[c.avatar]))
  const label=document.createElement('div')
  const strong=document.createElement('strong')
  strong.textContent=c.name
  label.append(strong,document.createElement('br'),subtitle||totals(c))
  row.append(label)
  return row
}
function button(row,title,fn){
  const b=document.createElement('button')
  b.textContent=title;b.onclick=fn;b.className='mini'
  row.append(b)
  return b
}
function add(g,card){
  if(card.id===g.save.profile.id)return
  const old=find(g,card.id)
  if(old)Object.assign(old,card)
  else g.save.friends.push(card)
  g.event('friend')
  g.live.request.delete(card.id)
  g.incoming=null
  if(g.live.links.get(card.id)?.open)g.live.share(card.id)
  else if(g.live.peer?.open)g.live.connect(card)
}
function renderList(g){
  const el=$('people'),live=g.live
  $('friends').classList.toggle('request',live.request.size>0)
  if(!el)return
  el.replaceChildren()
  for(const c of live.request.values()){
    const r=cardRow(c,'Would like to add you')
    button(r,'Accept',()=>{add(g,c);renderList(g)})
    button(r,'Decline',()=>{live.request.delete(c.id);live.links.get(c.id)?.close();renderList(g)})
    el.append(r)
  }
  for(const c of g.save.friends){
    const linked=live.linked.has(c.id)
    const status=(linked?'Online  ·  ':'')+totals(c)
    const row=cardRow(c,status)
    row.classList.toggle('online',linked)
    if(!linked&&live.peer?.open)button(row,'Sync',()=>live.connect(c))
    const remove=button(row,'Remove',()=>{
      if(remove.textContent==='Remove'){remove.textContent='Confirm';return}
      live.links.get(c.id)?.close();live.linked.delete(c.id)
      g.save.friends=g.save.friends.filter(v=>v.id!==c.id)
      g.persist();renderList(g)
    })
    el.append(row)
  }
  if(!el.childElementCount)el.textContent='No friends yet. Exchange invites to see each other here.'
  $('toggleLive').textContent=live.peer?'Go offline':'Go online'
  $('networkState').textContent=live.peer?.open?'Online · sharing progress':live.peer?'Connecting…':'Offline · saved invites'
}
class Live{
  constructor(g){
    this.g=g;this.request=new Map();this.links=new Map();this.linked=new Set()
    this.lastSent=''
  }
  start(){
    if(this.peer)return
    const g=this.g
    const peer=this.peer=new Peer(tag+g.save.profile.id,{debug:0,secure:true})
    renderList(g)
    peer.on('open',()=>{
      renderList(g)
      for(const c of g.save.friends)this.connect(c)
    })
    peer.on('connection',c=>this.accept(c,false))
    peer.on('call',c=>c.close())
    peer.on('error',e=>{
      if(e.type==='peer-unavailable'){
        setMessage('Your friend can sync when they open the game and go online.')
      }else if(!peer.open&&peer===this.peer){
        this.stop()
        setMessage('Live sync unavailable. You can still exchange invite links.')
      }
    })
    peer.on('disconnected',()=>{if(peer===this.peer)this.stop()})
    this.timer=setInterval(()=>{
      if(peer.open)for(const c of g.save.friends)if(!this.links.has(c.id))this.connect(c)
    },30000)
  }
  stop(){
    const p=this.peer
    this.peer=null;clearInterval(this.timer)
    p?.destroy()
    this.links.clear();this.linked.clear();this.request.clear()
    renderList(this.g)
  }
  connect(card){
    if(!this.peer?.open||this.links.has(card.id))return
    const c=this.peer.connect(tag+card.id,{reliable:true,serialization:'json'})
    if(c)this.accept(c,true)
  }
  accept(c,outgoing){
    const g=this.g
    const id=c.peer.slice(tag.length)
    if(!c.peer.startsWith(tag)||!/^[0-9a-f]{24}$/.test(id)||id===g.save.profile.id||this.links.size>=32){c.close();return}
    const old=this.links.get(id)
    if(old){
      // When both players go online together, keep just one data channel.
      if(old.open&&this.linked.has(id)||outgoing!==(g.save.profile.id<id)){c.close();return}
      old.close()
    }
    this.links.set(id,c)
    const closed=()=>{
      if(this.links.get(id)!==c)return
      this.links.delete(id)
      this.linked.delete(id);this.request.delete(id)
      renderList(g)
    }
    c.on('open',()=>{if(find(g,id))this.share(id)})
    c.on('data',data=>{
      if(this.links.get(id)!==c)return
      const value=decodeCard(data)
      if(value?.id!==id){c.close();return}
      const friend=find(g,id)
      if(!friend)this.request.set(id,value)
      else{
        this.linked.add(id)
        Object.assign(friend,value)
        g.persist()
      }
      renderList(g)
    })
    c.on('close',closed);c.on('error',closed)
    setTimeout(()=>{if(!c.open){closed();c.close()}},11000)
  }
  share(id){
    const c=this.links.get(id)
    if(c?.open&&find(this.g,id))c.send(encoded(profile(this.g)))
  }
  broadcast(){
    if(!this.peer?.open)return
    const next=encoded(profile(this.g))
    if(next===this.lastSent)return
    this.lastSent=next
    for(const c of this.g.save.friends)this.share(c.id)
  }
}
export function initFriends(g){
  g.save.friends??=[]
  g.save.profile??={id:uuid(),name:'Seashell',avatar:0}
  g.live=new Live(g)
  g.persist()
  const check=()=>{
    if(!location.hash.startsWith('#friend='))return
    g.incoming=decodeCard(location.hash)
    // Consume the fragment on file:// too, so scanning the same person's
    // invite after dismissing it can trigger a second hashchange.
    try{history.replaceState(history.state,'',location.href.split('#')[0])}
    catch{location.hash=''}
    showFriends(g)
    if(!g.incoming)setMessage('That invitation is incomplete. Try copying the whole link.')
  }
  check()
  window.addEventListener('hashchange',check)
  window.addEventListener('pagehide',()=>g.live.stop())
}
// Keep the invite on this device. The QR code and Copy invite carry
// exactly the same URL and both ask the recipient to accept.
function showCode(g){
  const code=qrMatrix(inviteURL(g))
  g.panel(`
    <h2>Friend invite</h2>
    <div id="codeCard">
      <canvas id="inviteCode" role="img" aria-label="Scan to open this friend invite"></canvas>
      <div>
        <div id="codeOwner"></div>
        <p>Scan with a phone camera, then tap Accept in Little Landing.</p>
        <p class="fine">Only show this to friends. Your invite includes your nickname, portrait and progress totals.</p>
        <button id="backToFriends" class="label">Back to friends</button>
      </div>
    </div>`)
  const canvas=$('inviteCode'),n=code.length,scale=8
  canvas.width=canvas.height=n*scale
  const c=canvas.getContext('2d')
  c.fillStyle='#fff'
  c.fillRect(0,0,canvas.width,canvas.height)
  c.fillStyle='#332037'
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    if(code[y][x])c.fillRect(x*scale,y*scale,scale,scale)
  }
  const {avatar,name}=g.save.profile
  $('codeOwner').append(awardIcon(avatars[avatar]),name)
  $('backToFriends').onclick=()=>showFriends(g)
}
export function showFriends(g){
  const me=g.save.profile
  g.panel(`
    <h2>Friends</h2>
    <div id="invite"></div>
    <div class="identity">
      <button id="avatar" aria-label="Choose next portrait"></button>
      <input id="nick" type="text" maxlength="20" autocomplete="off" aria-label="Nickname">
    </div>
    <div class="identity" id="inviteButtons">
      <button id="copyInvite" class="label">Copy invite</button>
      <button id="showCode" class="label">Show QR code</button>
    </div>
    <p>Send your link or show your code. Use your friend’s invite to add them back.</p>
    <div class="identity">
      <input id="friendLink" type="text" autocomplete="off" placeholder="Paste their invite" aria-label="Friend invite link">
      <button id="readInvite" class="label">Add friend</button>
    </div>
    <p id="friendNote" role="status"></p>
    <div id="people"></div>
    <div class="network"><span id="networkState"></span><button class="label" id="toggleLive"></button></div>
    <p class="fine">Go online together to sync nicknames, portraits, room totals and awards. PeerJS connects browsers directly and may reveal your IP address to a peer. Share invites with people you trust. Your room layouts stay on this device.</p>`)
  const nickname=$('nick')
  nickname.value=me.name
  const refresh=()=>{
    me.name=cleanName(nickname.value)||'Seashell'
    nickname.value=me.name
    $('avatar').replaceChildren(awardIcon(avatars[me.avatar]))
    g.persist()
  }
  nickname.onchange=refresh
  $('avatar').onclick=()=>{me.avatar=(me.avatar+1)%avatars.length;refresh()}
  refresh()
  $('showCode').onclick=()=>{refresh();showCode(g)}
  $('copyInvite').onclick=async()=>{
    refresh()
    const invite=inviteURL(g)
    try{await navigator.clipboard.writeText(invite);setMessage('Invite copied. Send it to your friend.')}
    catch{
      const field=$('friendLink')
      field.value=invite;field.focus();field.select()
      setMessage('Copy the selected invite link.')
    }
  }
  $('readInvite').onclick=()=>{
    const c=decodeCard($('friendLink').value)
    if(!c||c.id===me.id){setMessage(c?'That’s your own invite.':'Paste a complete invite link.');return}
    add(g,c);renderList(g);$('friendLink').value=''
    setMessage(c.name+' added. Share your invite back.')
  }
  if(g.incoming){
    const c=g.incoming
    if(c.id===me.id)setMessage('That’s your own invite.')
    else{
      const row=cardRow(c,'Friend invite')
      button(row,find(g,c.id)?'Update':'Accept',()=>{add(g,c);row.remove();renderList(g);setMessage('Added. Share your invite back or both go online.')})
      button(row,'Dismiss',()=>{row.remove();g.incoming=null})
      $('invite').append(row)
    }
  }
  $('toggleLive').onclick=()=>g.live.peer?g.live.stop():g.live.start()
  renderList(g)
}
