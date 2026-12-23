/* DevPad Settings */
(() => {
  const defaults={theme:'dark',terminalTheme:'dark',fontSize:14,tabSize:4,wordWrap:false,minimap:false,lineNumbers:true,previewSize:'large',bgTheme:'video'};
  let settings={...defaults,...JSON.parse(localStorage.getItem('devpad.settings')||'{}')};
  const panel=document.createElement('div');panel.id='settingsPanel';
  panel.innerHTML=`<div class="settingsCard"><h2>Settings</h2>
  <label>Editor theme <select id="setTheme"><option>dark</option><option>midnight</option><option>forest</option><option>light</option></select></label>
  <label>Terminal theme <select id="setTerminalTheme"><option>dark</option><option>midnight</option><option>forest</option><option>light</option></select></label>
  <label>Font size <input id="setFont" type="range" min="11" max="22"></label>
  <label>Tab size <select id="setTab"><option>2</option><option>4</option><option>8</option></select></label>
  <label><input id="setWrap" type="checkbox"> Word wrap</label>
  <label><input id="setMinimap" type="checkbox"> Minimap</label>
  <label><input id="setLines" type="checkbox"> Line numbers</label>
  <label>Preview size <select id="setPreviewSize"><option value="large">Large</option><option value="small">Small</option></select></label>
  <label>Background theme <select id="setBgTheme"><option value="video">Video Black</option><option value="vscode">VS Code Dark</option><option value="midnight">Midnight Blue</option><option value="light">Light</option></select></label>
  <div><strong>Quick guide</strong><p>Explorer opens files and examples. Preview shows the website or image. Run executes Python/JES. Terminal accepts help, ls, cd, cat file, run and clear.</p><p><strong>Install on iPad:</strong> open DevPad in Safari, tap Share, then Add to Home Screen. After the first load, the editor, JES and website preview work offline. Real Python downloads its engine on first use, so run Sudoku once while online.</p></div><div><strong>Support DevPad</strong><p>DevPad is free in public beta. Optional donations and a future Pro plan will support development. <a href="https://ko-fi.com/lxrelove" target="_blank" rel="noopener">Support on Ko-fi</a>.</p></div><div><strong>Feedback</strong><p>Found a bug or missing a feature? <a href="https://github.com/lxrelove/DevPad/issues/new/choose" target="_blank" rel="noopener">Send feedback on GitHub</a>.</p></div><button id="settingsClose">Close</button></div>`;
  document.body.appendChild(panel);
  const apply=()=>{
    localStorage.setItem('devpad.settings',JSON.stringify(settings));
    document.documentElement.dataset.theme=settings.theme;
    document.documentElement.dataset.terminalTheme=settings.terminalTheme;
    document.documentElement.dataset.bgTheme=settings.bgTheme||'video';
    document.body.dataset.previewSize=settings.previewSize||'large';
    const ed=document.getElementById('editor'),hl=document.getElementById('highlight');
    [ed,hl].forEach(el=>{if(el){el.style.fontSize=settings.fontSize+'px';el.style.tabSize=settings.tabSize;el.style.whiteSpace=settings.wordWrap?'pre-wrap':'pre';el.style.overflowWrap=settings.wordWrap?'anywhere':'normal';}});
    document.body.classList.toggle('showMinimap',settings.minimap);
    const gutter=document.getElementById('gutter');if(gutter)gutter.style.display=settings.lineNumbers?'block':'none';
  };
  const sync=()=>{setTheme.value=settings.theme;setTerminalTheme.value=settings.terminalTheme;setFont.value=settings.fontSize;setTab.value=settings.tabSize;setWrap.checked=settings.wordWrap;setMinimap.checked=settings.minimap;setLines.checked=settings.lineNumbers;setPreviewSize.value=settings.previewSize||'large';setBgTheme.value=settings.bgTheme||'video';};
  panel.addEventListener('change',()=>{settings={theme:setTheme.value,terminalTheme:setTerminalTheme.value,fontSize:+setFont.value,tabSize:+setTab.value,wordWrap:setWrap.checked,minimap:setMinimap.checked,lineNumbers:setLines.checked,previewSize:setPreviewSize.value,bgTheme:setBgTheme.value};apply();});
  settingsClose.onclick=()=>panel.classList.remove('open');
  const btn=document.createElement('button');btn.textContent='⚙';btn.title='Settings';btn.className='secondary';
  btn.onclick=()=>{sync();panel.classList.add('open');};
  document.querySelector('header')?.appendChild(btn);
  sync();apply();
})();


(() => {
  const header=document.querySelector('header');
  const preview=document.createElement('button');
  preview.id='previewBtn';preview.textContent='Preview';preview.className='secondary';
  preview.onclick=()=>document.getElementById('activityPreview')?.click();
  header?.appendChild(preview);

})();
