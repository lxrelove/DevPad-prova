(() => {
  const panel=document.createElement('div');panel.id='commandPalette';
  panel.innerHTML='<div class="paletteCard"><div class="paletteInputWrap"><svg class="paletteLens" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg><input id="paletteInput" placeholder="Type a command or search all files…" autocomplete="off"><span class="paletteEsc">esc</span></div><div id="paletteResults"></div><div class="paletteHint">↑↓ navigate · Enter open · Esc close</div></div>';
  document.body.appendChild(panel);
  const input=panel.querySelector('#paletteInput'),results=panel.querySelector('#paletteResults');let items=[],selected=0;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const commands=()=>[
    ['Run active file','Run',()=>window.run&&window.run()],
    ['New file','File',()=>window.newFile&&window.newFile()],
    ['New website','File',()=>window.newSite&&window.newSite()],
    ['Save active file','File',()=>window.saveFile&&window.saveFile()],
    ['Save project','File',()=>window.saveProject&&window.saveProject()],
    ['Export ZIP','File',()=>window.exportZip&&window.exportZip()],
    ['Find in active file','Search',()=>window.toggleFind&&window.toggleFind(false)],
    ['Replace in active file','Search',()=>window.toggleFind&&window.toggleFind(true)],
    ['Toggle Explorer','View',()=>window.toggleExplorer&&window.toggleExplorer()],
    ['Toggle Preview','View',()=>document.getElementById('previewBtn')?.click()],
    ['Close all editors','View',()=>window.closeAllEditors&&window.closeAllEditors()],
    ['Open Settings','Preferences',()=>document.querySelector('button[title="Settings"]')?.click()],
    ['Keyboard shortcuts','Help',()=>document.getElementById('help')?.classList.add('open')],
    ['Sync DevPad Projects folder','File',()=>window.syncDevPadProjects&&window.syncDevPadProjects()],
    ['Choose real projects folder','File',()=>window.chooseDevPadProjectsFolder&&window.chooseDevPadProjectsFolder()],
    ['Send feedback','Help',()=>window.open('https://github.com/lxrelove/DevPad/issues/new/choose','_blank')],
  ].map(([title,group,run])=>({title,group,run,kind:'command'}));
  function search(q){
    q=q.trim().toLowerCase();let out=commands().filter(c=>!q||(c.title+' '+c.group).toLowerCase().includes(q));
    const fs=window.files||[];
    fs.forEach(f=>{if(!q||f.name.toLowerCase().includes(q))out.push({title:f.name,group:'Open file',kind:'file',run:()=>window.switchTo&&window.switchTo(f.id)});});
    if(q.length>1){let count=0;for(const f of fs){const lines=String(f.content||'').split('\n');for(let i=0;i<lines.length&&count<40;i++){if(lines[i].toLowerCase().includes(q)){count++;out.push({title:`${f.name}:${i+1}  ${lines[i].trim().slice(0,90)}`,group:'Search result',kind:'result',run:()=>{window.switchTo&&window.switchTo(f.id);setTimeout(()=>{const ed=document.getElementById('editor');if(ed){const pos=lines.slice(0,i).join('\n').length+(i?1:0);ed.focus();ed.setSelectionRange(pos,pos+lines[i].length);ed.scrollTop=Math.max(0,(i-4)*20);}},50);}});}}}}
    return out.slice(0,60);
  }
  function render(){items=search(input.value);selected=Math.min(selected,Math.max(0,items.length-1));
    results.innerHTML=items.length?items.map((x,i)=>`<button class="paletteItem ${i===selected?'selected':''}" data-i="${i}"><span>${esc(x.title)}</span><small>${esc(x.group)}</small></button>`).join(''):'<div class="paletteEmpty">No commands or results</div>';
    results.querySelectorAll('.paletteItem').forEach(b=>b.onclick=()=>choose(+b.dataset.i));
    results.querySelector('.paletteItem.selected')?.scrollIntoView({block:'nearest'});}
  function open(){panel.classList.add('open');input.value='';selected=0;render();setTimeout(()=>input.focus(),30);}
  function close(){panel.classList.remove('open');document.getElementById('editor')?.focus();}
  function choose(i){const x=items[i];close();if(x)setTimeout(x.run,30);}
  input.addEventListener('input',()=>{selected=0;render();});
  input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();selected=Math.min(items.length-1,selected+1);render();}
    else if(e.key==='ArrowUp'){e.preventDefault();selected=Math.max(0,selected-1);render();}
    else if(e.key==='Enter'){e.preventDefault();choose(selected);}else if(e.key==='Escape')close();});
  panel.addEventListener('click',e=>{if(e.target===panel)close();});
  document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if((e.metaKey||e.ctrlKey)&&(k==='k'||(e.shiftKey&&k==='p'))){e.preventDefault();open();}});
  document.getElementById('activitySearch')?.addEventListener('click',open);
  window.openCommandPalette=open;
})();
