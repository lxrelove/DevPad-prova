/* DevPad v0.7.1 alpha — editor serio: temi, minimappa, scorciatoie. */
(() => {
  const themes = {
    dark: { bg:'#0d1117', panel:'#161b22', text:'#e6edf3', accent:'#238636' },
    midnight: { bg:'#070b1d', panel:'#101736', text:'#e8ecff', accent:'#7c3aed' },
    forest: { bg:'#071711', panel:'#10251b', text:'#e6fff2', accent:'#16a34a' },
    light: { bg:'#f6f8fa', panel:'#ffffff', text:'#1f2328', accent:'#0969da' }
  };
  const applyTheme = name => {
    const t = themes[name] || themes.dark;
    document.documentElement.style.setProperty('--devpad-bg', t.bg);
    document.documentElement.style.setProperty('--devpad-panel', t.panel);
    document.documentElement.style.setProperty('--devpad-text', t.text);
    document.documentElement.style.setProperty('--devpad-accent', t.accent);
    document.body.dataset.theme = name;
    try { localStorage.setItem('devpad.theme', name); } catch (e) {}
  };
  const header = document.querySelector('header');
  if (header && !document.getElementById('themeSelect')) {
    const sel = document.createElement('select');
    sel.id = 'themeSelect'; sel.className = 'secondary'; sel.setAttribute('aria-label', 'Editor theme');
    sel.innerHTML = Object.keys(themes).map(n => '<option value="' + n + '">Theme ' + n + '</option>').join('');
    sel.value = localStorage.getItem('devpad.theme') || 'dark';
    sel.onchange = () => applyTheme(sel.value);
    header.appendChild(sel); applyTheme(sel.value);
  }
  const wrap = document.getElementById('editorWrap'), editor = document.getElementById('editor');
  if (wrap && editor && !document.getElementById('minimap')) {
    const map = document.createElement('canvas'); map.id = 'minimap'; map.width = 90; map.height = 600;
    map.title = 'Minimap — tap to jump in file'; wrap.appendChild(map);
    const draw = () => {
      const ctx = map.getContext('2d'); ctx.clearRect(0,0,map.width,map.height);
      ctx.fillStyle = getComputedStyle(document.body).backgroundColor; ctx.fillRect(0,0,map.width,map.height);
      const lines = editor.value.split('\n'), step = Math.max(1, Math.floor(lines.length / 180));
      lines.forEach((line,i) => { if (i % step) return; const y = i / Math.max(1,lines.length) * map.height; ctx.fillStyle = line.trim().startsWith('#') || line.trim().startsWith('//') ? '#8b949e' : '#58a6ff'; ctx.fillRect(4,y,Math.min(82,4+line.length*1.4),2); });
      const ratio = editor.scrollTop / Math.max(1, editor.scrollHeight - editor.clientHeight);
      ctx.strokeStyle = '#f0883e'; ctx.strokeRect(1, ratio * (map.height-60), 88, 60);
    };
    editor.addEventListener('input', draw); editor.addEventListener('scroll', draw);
    map.addEventListener('pointerdown', e => { const r = map.getBoundingClientRect(); editor.scrollTop = (e.clientY-r.top)/r.height * editor.scrollHeight; draw(); });
    setTimeout(draw, 300);
  }
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') { e.preventDefault(); if(window.toggleExplorer)window.toggleExplorer(); else document.body.classList.toggle(window.innerWidth<=980?'showSide':'hideSide'); }
    if ((e.metaKey || e.ctrlKey) && e.key === '\\') { e.preventDefault(); document.querySelector('.preview')?.classList.toggle('expanded'); }
  });
})();

(() => {
  const toggleSidebar=()=>{if(window.toggleExplorer)window.toggleExplorer();else document.body.classList.toggle(window.innerWidth<=980?'showSide':'hideSide');};
  const menu=document.getElementById('menuBtn'); if(menu) menu.onclick=toggleSidebar;
  const bind=(id,fn)=>{const el=document.getElementById(id); if(el) el.onclick=fn;};
  bind('activityExplorer',toggleSidebar);
  bind('activitySearch',()=>document.getElementById('findBtn')?.click());
  bind('activityRun',()=>document.getElementById('runBtn')?.click());
  bind('activityPreview',()=>{if(window.togglePreview)window.togglePreview();else document.body.classList.toggle('hidePreview');});
  bind('activityHelp',()=>document.getElementById('helpBtn')?.click());
})();

(() => {
  const input=document.getElementById('terminalInput'), out=document.getElementById('output');
  const print=t=>{out.textContent += '\n$ '+t; out.scrollTop=out.scrollHeight;};
  document.getElementById('terminalToggle')?.addEventListener('click',()=>document.body.classList.toggle('terminalOpen'));
  input?.addEventListener('keydown',e=>{
    if(e.key!=='Enter')return;
    const cmd=input.value.trim(); input.value=''; if(!cmd)return; print(cmd);
    const [name,...args]=cmd.split(/\s+/);
    if(name==='help')print('help · ls · cat <file> · run · clear');
    else if(name==='ls')print((window.files||[]).map(f=>f.name).join('  ')||'No files');
    else if(name==='cat'){const f=(window.files||[]).find(x=>x.name===args.join(' '));print(f?f.content:'File not found');}
    else if(name==='run')document.getElementById('runBtn')?.click();
    else if(name==='clear')out.textContent='';
    else print('Unknown command. Type help.');
  });
})();

document.getElementById('output')?.addEventListener('click',()=>document.body.classList.toggle('terminalOpen'));

document.getElementById('siteConsoleHead')?.addEventListener('click',()=>document.body.classList.toggle('siteConsoleOpen'));
