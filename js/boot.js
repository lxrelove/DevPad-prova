/* v0.4 alpha: id migrati numerici, stato salvato e chiave legacy. */
(() => {
  const realId = id => { const f = files.find(x => String(x.id) === String(id)); return f ? f.id : id; };
  const prevSwitch = switchTo, prevClose = closeFile;
  switchTo = id => prevSwitch(realId(id));
  closeFile = id => prevClose(realId(id));
  const markSaved = () => files.forEach(f => { f.savedContent = f.content; f.dirtyFlag = false; });
  const prevAutosave = autosave;
  autosave = function () {
    prevAutosave();
    try { localStorage.setItem('devpad-v3', JSON.stringify(files.map(f => ({ name: f.name, content: f.content })))); } catch (e) {}
    markSaved(); renderChrome();
  };
  const bindProjectSelect = () => {
    const sel = document.getElementById('wsProject');
    if (!sel || sel.dataset.boundFix) return;
    sel.dataset.boundFix = '1';
    const internal = sel.onchange;
    sel.onchange = e => {
      const before = localStorage.getItem('devpad.workspace.v2');
      if (internal) internal(e);
      if (localStorage.getItem('devpad.workspace.v2') === before) {
        try {
          const d = JSON.parse(before || 'null');
          const target = d && d.projects.find(p => String(p.id) === e.target.value);
          if (target && String(d.activeProjectId) !== String(target.id)) {
            d.activeProjectId = target.id;
            localStorage.setItem('devpad.workspace.v2', JSON.stringify(d));
            location.reload();
          }
        } catch (err) {}
      }
    };
  };
  bindProjectSelect();
  new MutationObserver(bindProjectSelect).observe(document.getElementById('sidebar'), { childList: true, subtree: true });
  markSaved(); renderChrome();
})();

/* v0.6: offline PWA */
if('serviceWorker' in navigator){let refreshing=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refreshing)return;refreshing=true;location.reload();});window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{}));}
