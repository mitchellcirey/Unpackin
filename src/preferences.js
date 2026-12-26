import {showProfile} from './profile.js'
import {decorate} from './icons.js'
import {exportSave,pickSave} from './transfer.js'
const $=id=>document.getElementById(id)
export function settings(g){
  g.panel(`
    <h2>Settings</h2>
    <div id="settingsBody">
      <div class="optionsArt panorama"></div>
      <div class="settingPair">
        <button id="helpPage" class="label" data-icon="hint">How to play</button>
        <button id="customize" class="label" data-icon="friends">Name & pet</button>
      </div>
      <label class="volumeStrip">Sounds <input id="volume" type="range" min="0" max="100"><span id="volumeText"></span></label>
      <div class="settingPair">
        <button id="motion" class="label"></button>
        <button id="speed" class="label"></button>
        <button id="autoNext" class="label"></button>
        <button id="restart" class="label">Restart room</button>
      </div>
      <div id="saveBox">
        <p id="saveStatus" role="status"></p>
        <div class="settingPair">
          <button id="exportSave" class="label">Save to file</button>
          <button id="pickSave" class="label">Load from file</button>
        </div>
      </div>
    </div>`)
  decorate($('settingsBody'))
  $('saveStatus').textContent=g.noSave?'Progress is temporary. Save a copy below.':'Progress saves in this browser.'
  $('exportSave').onclick=()=>exportSave(g)
  $('pickSave').onclick=()=>pickSave(g)
  $('helpPage').onclick=()=>showHelp(g)
  $('customize').onclick=()=>showProfile(g)
  const volume=$('volume')
  volume.value=Math.round(g.sound.volume*100)
  const setValue=()=>$('volumeText').textContent=volume.value+'%'
  setValue()
  volume.oninput=()=>{g.sound.volume=Number(volume.value)/100;setValue();g.persist()}
  volume.onchange=()=>g.sound.play('cup',1)
  const label=()=>{
    $('motion').textContent=g.motion?'Motion on':'Motion off'
    $('speed').textContent=g.save.fast?'Quick steps':'Normal steps'
    $('speed').disabled=!g.motion
    $('autoNext').textContent=g.save.auto?'Auto next on':'Auto next off'
    for(const [id,active] of [['motion',g.motion],['speed',g.save.fast],['autoNext',g.save.auto]])$(id).setAttribute('aria-pressed',String(!!active))
  }
  $('speed').onclick=()=>{g.save.fast=!g.save.fast;label();g.persist()}
  $('motion').onclick=()=>{
    g.motion=!g.motion
    if(!g.motion)g.walker.flush()
    label();g.persist();g.dirty=true
    document.body.classList.toggle('still',!g.motion)
  }
  $('autoNext').onclick=()=>{
    g.save.auto=!g.save.auto
    if(g.save.auto)g.startNext()
    else g.stopNext()
    label();g.persist()
  }
  $('restart').onclick=()=>g.restart()
  label()
}
function showHelp(g){
  const rules=[
    ['box','Unpack','Tap a box, then tap an open spot on the floor or furniture. Dragging works too. You can choose the next move while she walks.'],
    ['cabinet','Put things away','Tap the cabinet button or a door. Choose a belonging, then tap + on a shelf. Tap a stored item to take it out.'],
    ['rotate','Make it yours','Tap a belonging to move it again. Turn changes its direction. Store sets it aside. Items lets you retrieve it later.'],
    ['hint','Follow the sparkles','In Rearrange rooms, move each marked item once. Tap or swipe across messes to clean. Hint can show a good spot or find a missed spill.'],
    ['plus','Look closer','Pinch to zoom and slide two fingers to pan. Drag to see a close-up. When zoomed in, hold near an edge to scroll. On a computer, use the wheel, then drag open space.']
  ]
  g.panel('<h2>How to play</h2><div class="guide">'+rules.map(([icon,title,description])=>'<section data-icon="'+icon+'"><div><strong>'+title+'</strong><p>'+description+'</p></div></section>').join('')+
    '</div><details><summary>Keyboard controls</summary><p>1–3 pick a box. R turns. Z undoes. B stores or retrieves. C opens cupboards and D cycles drawers. H suggests a spot and Enter accepts. Esc cancels. Space finishes queued moves with empty hands. 0 resets zoom.</p></details><div class="actions"><button class="label" id="settingsBack">Back</button><button class="big" id="helpDone">Got it</button></div>')
  decorate($('content'))
  $('settingsBack').onclick=()=>settings(g)
  $('helpDone').onclick=()=>$('panel').close()
}
