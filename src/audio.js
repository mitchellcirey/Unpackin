const ids=['dd60bf98-92ac-4e8c-a86c-a1738e03c684','6ad6bb98-eeba-43bb-adb2-42d1e8d628bf']
export class Sound{
  constructor(volume){
    this.volume=volume
    this.buffers={}
    this.track=-1
    for(let i=0;i<2;i++)document.querySelector('#take'+(i+1)).onclick=()=>this.channel(i)
    document.querySelector('#silence').onclick=()=>this.channel(-1)
  }
  channel(i){
    const mount=document.querySelector('#stream')
    mount.replaceChildren()
    this.track=i
    if(i>=0){
      const frame=document.createElement('iframe')
      frame.title='Suno · A Window for the Fern'
      frame.src='https://suno.com/embed/'+ids[i]
      frame.allow='autoplay; encrypted-media'
      frame.referrerPolicy='strict-origin-when-cross-origin'
      mount.append(frame)
    }
    for(let j=0;j<2;j++)document.querySelector('#take'+(j+1)).classList.toggle('active',j===i)
  }
  async play(name,pitch=1,gain=1){
    if(!this.volume||!ASSETS[name]||!window.AudioContext)return
    try{
      const ctx=this.ctx??=new AudioContext()
      if(ctx.state==='suspended')await ctx.resume()
      const sound=this.buffers[name]??=ctx.decodeAudioData(Uint8Array.from(atob(ASSETS[name].split(',')[1]),c=>c.charCodeAt(0)).buffer)
      const src=ctx.createBufferSource()
      src.buffer=await sound
      const amp=ctx.createGain()
      amp.gain.value=this.volume*gain*.65
      src.playbackRate.value=pitch
      src.connect(amp);amp.connect(ctx.destination);src.start()
    }catch(e){console.warn('Could not play effect',name,e.message)}
  }
}
