/* DevPad v1.2.1 beta — fondamenta workspace.
   Layer sopra l'app esistente: editor, Python/JES e anteprima restano quelli di v0.3.
   Formato .devpad v2 (progetto o workspace); import compatibile con v1 e v3. */
(() => {
const q = id => document.getElementById(id);
const WS_KEY = 'devpad.workspace.v2';
const origRender = renderChrome, origSwitch = switchTo;
let ws = null, collapsed = new Set(), currentFolder = '', siteEntry = '';
const uid = () => 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const base = p => String(p || '').split('/').filter(Boolean).pop() || '';
const dirOf = p => { const a = String(p || '').split('/').filter(Boolean); a.pop(); return a.join('/'); };
function cleanPath(p) {
  const out = [];
  for (const part of String(p || '').replace(/\\/g, '/').split('/')) {
    const s = part.trim();
    if (!s || s === '.') continue;
    if (s === '..') { out.pop(); continue; }
    out.push(s);
  }
  return out.join('/');
}
const proj = () => ws.projects.find(p => p.id === ws.activeProjectId) || ws.projects[0];
const fileById = id => proj().files.find(f => f.id === id);
const fileByPath = p => { p = cleanPath(p).toLowerCase(); return proj().files.find(f => f.path.toLowerCase() === p); };
function normFile(f) {
  const path = cleanPath(f.path || f.name || 'file.txt') || 'file.txt';
  return { id: f.id || uid(), path, name: path, content: String(f.content ?? '') };
}
function normProject(p, fallback) {
  const files = (Array.isArray(p.files) ? p.files : []).map(normFile);
  const seen = new Set();
  for (const f of files) { let path = f.path, n = 2; while (seen.has(path.toLowerCase())) { const d = dirOf(f.path), b = base(f.path), i = b.lastIndexOf('.'); path = (d ? d + '/' : '') + (i > 0 ? b.slice(0, i) + '-' + n + b.slice(i) : b + '-' + n); n++; } f.path = f.name = path; seen.add(path.toLowerCase()); }
  const folders = [...new Set((Array.isArray(p.folders) ? p.folders : []).map(cleanPath).filter(Boolean))];
  /* open=[] e uno stato valido (stato vuoto) e va rispettato: mai riaprire
     file di default ne resuscitare activeFileId dentro open. Senza campo open
     (formati vecchi/import) si parte chiusi, i file restano in Explorer. */
  let open = (Array.isArray(p.open) ? p.open : []).filter(id => files.some(f => f.id === id));
  let activeFileId = open.includes(p.activeFileId) ? p.activeFileId : (open[0] || null);
  return { id: p.id || uid(), name: String(p.name || fallback || 'Project'), files, folders, open, activeFileId };
}
function template(kind, name) { const done = pr => { if (pr.files.length) { pr.open = [pr.files[0].id]; pr.activeFileId = pr.files[0].id; } return pr; };
  if (kind === 'python') return done(normProject({ name, files: [
    { path: 'main.py', content: "# " + name + "\nprint('Hello from DevPad!')\n" },
    { path: 'esercizi/immagini.py', content: "# Esercizi JES: apri un esempio dalla barra laterale.\n" }
  ]}));
  if (kind === 'empty') return normProject({ name, files: [], open: [], activeFileId: null });
  return done(normProject({ name, files: [
    { path: 'index.html', content: '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + name + '</title>\n<link rel="stylesheet" href="css/style.css">\n</head>\n<body>\n<h1>' + name + '</h1>\n<p>Edit index.html, css/style.css and js/app.js.</p>\n<button id="btn">Tap</button>\n<script src="js/app.js" defer><\/script>\n</body>\n</html>\n' },
    { path: 'css/style.css', content: 'body{font-family:system-ui,sans-serif;margin:40px;background:#0d1117;color:#e6edf3}button{padding:10px 16px;border-radius:10px;border:0;background:#238636;color:#fff}\n' },
    { path: 'js/app.js', content: "document.getElementById('btn').onclick = () => alert('It works!');\nconsole.log('Live site ready');\n" }
  ]}));
}
function syncGlobal() { const p = proj(); p.files.forEach(f => f.name = f.path); files = p.files; activeId = p.activeFileId; }
function saveWS() {
  try {
    localStorage.setItem(WS_KEY, JSON.stringify({ app: 'DevPad', version: 2, kind: 'workspace', activeProjectId: ws.activeProjectId, projects: ws.projects }));
    localStorage.setItem('devpad.files.v3', JSON.stringify(proj().files.map(f => ({ name: f.path, content: f.content }))));
    const s = q('saveState'); if (s) s.textContent = 'Saved ✓';
  } catch (e) { toast('Save failed: storage full'); }
}

/* ---------- Migrazione stato vuoto v2 (una volta sola) ----------
   Se la sessione salvata contiene solo file di esempio/default mai modificati
   (Welcome, esempi JES, sito index/style/script), chiudi tutte le tab e mostra
   lo stato vuoto. Se c'e anche un solo file creato/modificato dall'utente o
   una cartella sua, la sessione non si tocca. I file restano in Explorer. */
const EMPTY_START_FLAG = 'devpad.emptyStart.v3';
function defaultExampleContents() {
  const map = new Map();
  const add = (name, content) => { if (!map.has(name)) map.set(name, new Set()); map.get(name).add(String(content)); };
  if (typeof EXAMPLES !== 'undefined') EXAMPLES.forEach(f => add(f.name, f.content));
  if (typeof SITE_FILES !== 'undefined') SITE_FILES.forEach(f => add(f.name, f.content));
  add('Welcome.md', `# Welcome to DevPad 👋

DevPad is a free, open-source, VS Code-style editor built for iPad and every kind of tablet. It also works on desktop and the web; phone support is improving.

## Start here
- Tap **New file** on the empty screen, or press Ctrl/Cmd+K for the Command Palette
- Open **Explorer** (top icon in the left bar) to see projects, files and EXAMPLES
- Open **Preview** (split-screen icon in the left bar) to see your website or JES image on the right
- Run Python and JES image examples from EXAMPLES
- Build websites with HTML, CSS and JavaScript
- Projects save automatically in DevPad Projects

## Shortcuts
- Ctrl/Cmd+S — Save
- Ctrl/Cmd+F — Find
- Ctrl/Cmd+B — Explorer
- Ctrl/Cmd+K — Command Palette and global search
`);
  return map;
}
function isUnmodifiedDefaultFile(f, defaults) {
  const path = cleanPath(f.path || f.name || '');
  return defaults.has(path) && defaults.get(path).has(String(f.content ?? ''));
}
function migrateEmptyStartOnce(projects) {
  try {
    if (localStorage.getItem(EMPTY_START_FLAG)) return false;
    localStorage.setItem(EMPTY_START_FLAG, '1');
    const defaults = defaultExampleContents();
    const allFiles = projects.flatMap(pr => Array.isArray(pr.files) ? pr.files : []);
    /* v3: anche se un esempio e stato toccato in prova, se tutti i file sono
       nomi di esempio/default noti e non ci sono cartelle utente, e la vecchia
       sessione esempi: chiudi le tab una volta (i file restano in Explorer). */
    const hasUserWork = allFiles.some(f => !defaults.has(cleanPath(f.path || f.name || ''))) ||
      projects.some(pr => Array.isArray(pr.folders) && pr.folders.length);
    if (hasUserWork || !allFiles.length) return false;
    let changed = false;
    projects.forEach(pr => {
      if ((Array.isArray(pr.open) && pr.open.length) || pr.activeFileId) changed = true;
      pr.open = []; pr.activeFileId = null;
    });
    return changed;
  } catch (e) { return false; }
}

function loadWS() {
  try {
    const d = JSON.parse(localStorage.getItem(WS_KEY) || 'null');
    if (d && Array.isArray(d.projects) && d.projects.length) {
      ws = { activeProjectId: d.activeProjectId, projects: d.projects.map((p, i) => normProject(p, 'Project ' + (i + 1))) };
      if (!ws.projects.some(p => p.id === ws.activeProjectId)) ws.activeProjectId = ws.projects[0].id;
      migrateEmptyStartOnce(ws.projects);
      return;
    }
  } catch (e) {}
  const first = normProject({ name: 'My project', files: files.map(f => ({ id: f.id, path: f.name, content: f.content })), open: [], activeFileId: null });
  ws = { activeProjectId: first.id, projects: [first] };
  migrateEmptyStartOnce(ws.projects);
}
function download(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const safeName = s => String(s || 'devpad').replace(/[^a-z0-9à-ÿ _-]+/gi, '').trim().replace(/\s+/g, '-') || 'devpad';

/* ---------- Explorer / breadcrumb / tab ---------- */
function treeHTML() {
  const root = { folders: new Map(), files: [] };
  const ensure = path => { let node = root; for (const part of path.split('/').filter(Boolean)) { if (!node.folders.has(part)) node.folders.set(part, { folders: new Map(), files: [] }); node = node.folders.get(part); } return node; };
  proj().folders.forEach(f => ensure(f));
  proj().files.forEach(f => ensure(dirOf(f.path)).files.push(f));
  const render = (node, prefix, depth) => {
    let h = '';
    for (const name of [...node.folders.keys()].sort((a, b) => a.localeCompare(b))) {
      const path = prefix ? prefix + '/' + name : name, closed = collapsed.has(path);
      h += '<button class="ws-item ws-folder" data-folder="' + escapeHtml(path) + '" style="padding-left:' + (6 + depth * 14) + 'px"><span class="chev">' + (closed ? '›' : '⌄') + '</span><span class="folderIco"></span>' + escapeHtml(name) + '</button>';
      if (!closed) h += render(node.folders.get(name), path, depth + 1);
    }
    for (const f of node.files.slice().sort((a, b) => a.path.localeCompare(b.path))) {
      const ext=(base(f.path).split('.').pop()||'').toLowerCase(); h += '<button class="ws-item' + (f.id === proj().activeFileId ? ' active' : '') + '" data-file="' + f.id + '" title="' + escapeHtml(f.path) + '" style="padding-left:' + (26 + depth * 14) + 'px"><span class="fileIco ico-' + ext + '">' + (ext==='md'?'◆':ext==='py'?'Py':ext==='html'?'&lt;&gt;':ext==='css'?'#':ext==='js'?'JS':'▤') + '</span>' + escapeHtml(base(f.path)) + '</button>';
    }
    return h;
  };
  return render(root, '', 0) || '<div style="color:#8b949e;padding:6px">No files. Create the first file.</div>';
}
function renderCrumb() {
  let el = q('wsCrumb');
  if (!el) { el = document.createElement('div'); el.id = 'wsCrumb'; el.className = 'ws-crumb'; const bar = q('fileBar'); if (bar && bar.parentNode) bar.parentNode.insertBefore(el, bar); }
  const f = fileById(proj().activeFileId);
  const parts = f ? f.path.split('/') : [];
  let h = '<button data-crumb="">' + escapeHtml(proj().name) + '</button>';
  parts.forEach((part, i) => {
    h += '<span>›</span>';
    if (i < parts.length - 1) h += '<button data-crumb="' + escapeHtml(parts.slice(0, i + 1).join('/')) + '">' + escapeHtml(part) + '</button>';
    else h += '<span style="color:#e6edf3">' + escapeHtml(part) + '</span>';
  });
  if (!f) h += '<span>› no file open</span>';
  el.innerHTML = h;
}
function renderWorkspace() {
  let panel = q('wsPanel');
  if (!panel) { panel = document.createElement('section'); panel.id = 'wsPanel'; panel.className = 'ws-panel'; const side = q('sidebar'); if (side) side.insertBefore(panel, side.firstChild); }
  const wasOpen = panel.classList.contains('drawerOpen');
  panel.innerHTML = '<div class="exp-head"><span>EXPLORER</span><span class="exp-head-icons"><button data-ws="newfile" title="New File">🗎＋</button><button data-ws="newfolder" title="New Folder">🗀＋</button><button id="expMenu" title="Views and More Actions">···</button></span></div>' +
    '<div class="exp-project"><span class="chev">⌄</span><span class="folderIco"></span><select id="wsProject" aria-label="Active project">' + ws.projects.map(p => '<option value="' + p.id + '"' + (p.id === ws.activeProjectId ? ' selected' : '') + '>' + escapeHtml(p.name) + '</option>').join('') + '</select></div>' +
    '<div class="exp-drawer">' +
    '<div class="ws-row"><button data-ws="new">＋ Project</button><button data-ws="rename" class="secondary">Rename</button><button data-ws="duplicate" class="secondary">Duplicate</button><button data-ws="delete" class="secondary">Delete</button></div>' +
    '<div class="ws-row"><button data-ws="zipout" class="secondary">Export ZIP</button><button data-ws="import" class="secondary">Import ZIP/.devpad</button><button data-ws="wsout" class="secondary">Save workspace</button></div>' +
    '<div class="exp-note">v1.2.1 beta · projects and folders stay on this device.</div></div>';
  if (wasOpen) panel.classList.add('drawerOpen');
  q('wsProject').onchange = e => activateProject(e.target.value);
  const menu = q('expMenu'); if (menu) menu.onclick = () => panel.classList.toggle('drawerOpen');
  panel.querySelectorAll('[data-ws]').forEach(b => b.onclick = () => wsAction(b.dataset.ws));
}
renderChrome = function () {
  syncGlobal();
  origRender();
  const p = proj();
  const tabs = q('tabs');
  if (tabs) tabs.innerHTML = p.open.map(id => fileById(id)).filter(Boolean).map(f =>
    '<span class="ws-tab' + (f.id === p.activeFileId ? ' active' : '') + '" data-tab="' + f.id + '" title="' + escapeHtml(f.path) + '"><span class="fileIco ico-' + (base(f.path).split('.').pop()||'').toLowerCase() + '">' + ((base(f.path).split('.').pop()||'').toLowerCase()==='md'?'◆':(base(f.path).split('.').pop()||'').toLowerCase()==='py'?'Py':(base(f.path).split('.').pop()||'').toLowerCase()==='html'?'&lt;&gt;':(base(f.path).split('.').pop()||'').toLowerCase()==='css'?'#':(base(f.path).split('.').pop()||'').toLowerCase()==='js'?'JS':'▤') + '</span>' + escapeHtml(base(f.path)) + (dirOf(f.path) ? ' <small>' + escapeHtml(dirOf(f.path)) + '</small>' : '') + '<span class="x" data-close="' + f.id + '" title="Close tab (file remains)">×</span></span>').join('') +
    '<button class="secondary small" data-newtab="1" title="New file">＋</button>' +
    (p.open.length ? '<button class="secondary small closeAllTabs" data-closeall="1" title="Close all editors">Close all</button>' : '');
  const list = q('openFiles'); if (list) { list.className = 'ws-tree'; list.innerHTML = treeHTML(); }
  const empty = q('empty');
  if (empty && !fileById(p.activeFileId)) { empty.style.display = 'flex'; }
  renderCrumb();
};
switchTo = function (id) {
  const f = fileById(id); if (!f) return;
  if (!proj().open.includes(id)) proj().open.push(id);
  proj().activeFileId = id; activeId = id; currentFolder = dirOf(f.path);
  origSwitch(id); renderChrome(); saveWS();
};
closeFile = function (id) {
  const p = proj(); p.open = p.open.filter(x => x !== id);
  if (p.activeFileId === id) {
    p.activeFileId = p.open[p.open.length - 1] || null; activeId = p.activeFileId;
    if (p.activeFileId) { origSwitch(p.activeFileId); } else { editor.value = ''; if (typeof updateHighlight === 'function') updateHighlight(); }
  }
  renderChrome(); saveWS();
};

window.closeAllEditors = function () {
  const p = proj();
  if (!p.open.length && !p.activeFileId) return;
  syncFromEditor();
  p.open = []; p.activeFileId = null; activeId = null; editor.value = '';
  if (typeof updateHighlight === 'function') updateHighlight();
  renderChrome(); saveWS(); log('All editors closed.');
};
autosave = function () { saveWS(); };
window.addEventListener('pagehide', () => { if (ws) saveWS(); });
window.addEventListener('beforeunload', () => { if (ws) saveWS(); });
function activateProject(id) {
  if (!ws.projects.some(p => p.id === id)) return;
  syncFromEditor(); ws.activeProjectId = id; siteEntry = '';
  const p = proj(); currentFolder = p.activeFileId && fileById(p.activeFileId) ? dirOf(fileById(p.activeFileId).path) : '';
  syncGlobal(); renderWorkspace();
  if (p.activeFileId) origSwitch(p.activeFileId); else { editor.value = ''; }
  renderChrome(); saveWS();
  log('Active project: ' + p.name);
}

/* ---------- File e cartelle ---------- */
addFile = function (name, content, switchIt) {
  const path = cleanPath(name); if (!path) return null;
  const existing = fileByPath(path);
  if (existing) { if (switchIt !== false) switchTo(existing.id); return existing; }
  const f = normFile({ path, content: content || '' });
  proj().files.push(f);
  const d = dirOf(path); if (d && !proj().folders.includes(d)) proj().folders.push(d);
  syncGlobal();
  if (switchIt !== false) switchTo(f.id); else { renderChrome(); saveWS(); }
  return f;
};
newFile = async function () {
  let n = 1, suggested = 'untitled.py';
  while (fileByPath((currentFolder ? currentFolder + '/' : '') + suggested)) { n++; suggested = 'untitled-' + n + '.py'; }
  const start = currentFolder ? currentFolder + '/' + suggested : suggested;
  const name = await showDialog({ title: 'New file', label: 'Path (use / for folders)', value: start, hint: 'Examples: index.html, css/style.css, exercises/main.py', okText: 'Create' });
  if (!name) return;
  const path = cleanPath(name);
  if (!path || !base(path).includes('.')) { toast('Invalid name: add an extension, e.g. .html .css .js .py'); return; }
  if (fileByPath(path)) { toast('Already exists: ' + path); switchTo(fileByPath(path).id); return; }
  addFile(path, starterFor ? starterFor(path) : '');
};
async function newFolder() {
  const name = await showDialog({ title: 'Nuova cartella', label: 'Percorso cartella', value: currentFolder ? currentFolder + '/nuova-cartella' : 'nuova-cartella', hint: 'Esempio: css oppure esercizi/immagini', okText: 'Crea' });
  const path = cleanPath(name || ''); if (!path) return;
  if (!proj().folders.includes(path)) proj().folders.push(path);
  currentFolder = path; collapsed.delete(path); renderChrome(); saveWS(); toast('Folder created: ' + path);
}
renameFile = async function () {
  const f = fileById(proj().activeFileId); if (!f) return;
  const name = await showDialog({ title: 'Rename / move file', label: 'New path', value: f.path, hint: 'Change folder by editing the path, e.g. css/style.css', okText: 'Move' });
  const path = cleanPath(name || ''); if (!path || path === f.path) return;
  if (fileByPath(path)) { toast('Esiste già: ' + path); return; }
  f.path = f.name = path;
  const d = dirOf(path); if (d && !proj().folders.includes(d)) proj().folders.push(d);
  currentFolder = d; syncGlobal(); renderChrome(); saveWS();
  if (typeof renderSitePreview === 'function') renderSitePreview();
  toast('File spostato in ' + path);
};
deleteActive = async function () {
  const f = fileById(proj().activeFileId); if (!f) return;
  const ok = await showDialog({ title: 'Deletere il file?', label: 'Type DELETE to confirm', value: '', hint: f.path + ' verrà eliminato dal progetto.', okText: 'Delete', danger: true });
  if (ok !== 'DELETE') return;
  const p = proj(); p.files = p.files.filter(x => x.id !== f.id); p.open = p.open.filter(x => x !== f.id);
  p.activeFileId = p.open[p.open.length - 1] || null; activeId = p.activeFileId; syncGlobal();
  if (p.activeFileId) origSwitch(p.activeFileId); else editor.value = '';
  renderChrome(); saveWS(); toast('Deleteto ' + f.path);
};
duplicateActive = function () {
  const f = fileById(proj().activeFileId); if (!f) return;
  syncFromEditor();
  const d = dirOf(f.path), b = base(f.path), i = b.lastIndexOf('.');
  let n = 1, path;
  do { path = (d ? d + '/' : '') + (i > 0 ? b.slice(0, i) + '-copia' + (n > 1 ? n : '') + b.slice(i) : b + '-copia' + (n > 1 ? n : '')); n++; } while (fileByPath(path));
  addFile(path, f.content);
};
saveFile = function () {
  const f = fileById(proj().activeFileId); if (!f) return;
  syncFromEditor(); download(base(f.path), new Blob([f.content], { type: 'text/plain;charset=utf-8' }));
};

/* ---------- Progetti ---------- */
async function wsAction(act) {
  const p = proj();
  if (act === 'newfile') return newFile();
  if (act === 'newfolder') return newFolder();
  if (act === 'import') { q('openFile').click(); return; }
  if (act === 'zipout') return exportZip();
  if (act === 'wsout') return exportDevpad(true);
  if (act === 'new') {
    const name = await showDialog({ title: 'New project', label: 'Project name', value: 'New project', okText: 'Continue' });
    if (!name) return;
    const kind = await showDialog({ title: 'Template', label: 'Type: website, python or empty', value: 'website', hint: 'website = index.html + css/ + js/ · python = main.py · empty = no files', okText: 'Create project' });
    if (kind === null) return;
    const k = String(kind).trim().toLowerCase();
    const np = template(['website', 'python', 'empty'].includes(k) ? k : 'website', name.trim() || 'New project');
    ws.projects.push(np); activateProject(np.id); toast('Project creato: ' + np.name); return;
  }
  if (act === 'rename') {
    const name = await showDialog({ title: 'Rename progetto', label: 'Project name', value: p.name, okText: 'Rename' });
    if (name && name.trim()) { p.name = name.trim(); renderWorkspace(); renderChrome(); saveWS(); } return;
  }
  if (act === 'duplicate') {
    syncFromEditor();
    const copy = normProject(JSON.parse(JSON.stringify(p)), p.name + ' copia');
    copy.id = uid(); copy.name = p.name + ' copia';
    const idMap = {};
    copy.files.forEach((f, i) => { const old = p.files[i] && p.files[i].id; f.id = uid(); if (old) idMap[old] = f.id; });
    copy.open = p.open.map(id => idMap[id]).filter(Boolean);
    copy.activeFileId = idMap[p.activeFileId] || copy.open[0] || null;
    ws.projects.push(copy); activateProject(copy.id); toast('Project duplicato'); return;
  }
  if (act === 'delete') {
    if (ws.projects.length < 2) { toast('Serve almeno un progetto nel workspace'); return; }
    const ok = await showDialog({ title: 'Delete project?', label: 'Type DELETE to confirm', value: '', hint: p.name + ' and all its files will be deleted from this device.', okText: 'Delete', danger: true });
    if (ok !== 'DELETE') return;
    ws.projects = ws.projects.filter(x => x.id !== p.id);
    activateProject(ws.projects[0].id); toast('Project eliminato');
  }
}
function exportDevpad(wholeWorkspace) {
  syncFromEditor();
  const data = wholeWorkspace
    ? { app: 'DevPad', version: 2, kind: 'workspace', activeProjectId: ws.activeProjectId, projects: ws.projects }
    : { app: 'DevPad', version: 2, kind: 'project', project: proj() };
  download(safeName(wholeWorkspace ? 'devpad-workspace' : proj().name) + '.devpad', new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  toast(wholeWorkspace ? 'Workspace .devpad v2 saved' : 'Project .devpad v2 saved');
}
saveProject = function () { exportDevpad(false); };

/* ---------- ZIP senza librerie esterne ---------- */
const crcTable = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(bytes) { let c = 0xFFFFFFFF; for (const b of bytes) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function exportZip() {
  syncFromEditor();
  const enc = new TextEncoder(), parts = [], central = [];
  let offset = 0;
  const now = new Date();
  const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
  const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const entries = [];
  proj().folders.forEach(f => entries.push({ path: f + '/', data: new Uint8Array(0) }));
  proj().files.forEach(f => entries.push({ path: f.path, data: f.content.startsWith('data:') && f.content.includes(';base64,') ? Uint8Array.from(atob(f.content.split(',')[1]), c => c.charCodeAt(0)) : enc.encode(f.content) }));
  for (const e of entries) {
    const name = enc.encode(e.path), crc = crc32(e.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x800, true);
    local.setUint16(10, dosTime, true); local.setUint16(12, dosDate, true);
    local.setUint32(14, crc, true); local.setUint32(18, e.data.length, true); local.setUint32(22, e.data.length, true);
    local.setUint16(26, name.length, true);
    parts.push(new Uint8Array(local.buffer), name, e.data);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true); cen.setUint16(8, 0x800, true);
    cen.setUint16(12, dosTime, true); cen.setUint16(14, dosDate, true);
    cen.setUint32(16, crc, true); cen.setUint32(20, e.data.length, true); cen.setUint32(24, e.data.length, true);
    cen.setUint16(28, name.length, true); cen.setUint32(42, offset, true);
    central.push(new Uint8Array(cen.buffer), name);
    offset += 30 + name.length + e.data.length;
  }
  const centralSize = central.reduce((s, a) => s + a.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true);
  end.setUint32(12, centralSize, true); end.setUint32(16, offset, true);
  download(safeName(proj().name) + '.zip', new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' }));
  toast('ZIP esportato con cartelle: ' + proj().name);
}
async function importZip(file) {
  const buf = await file.arrayBuffer(), view = new DataView(buf), bytes = new Uint8Array(buf);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('Invalid ZIP file');
  const count = view.getUint16(eocd + 10, true); let p = view.getUint32(eocd + 16, true);
  const dec = new TextDecoder(), entries = [];
  for (let i = 0; i < count; i++) {
    if (view.getUint32(p, true) !== 0x02014b50) break;
    const method = view.getUint16(p + 10, true), compSize = view.getUint32(p + 20, true);
    const nameLen = view.getUint16(p + 28, true), extraLen = view.getUint16(p + 30, true), commentLen = view.getUint16(p + 32, true);
    const localOff = view.getUint32(p + 42, true);
    const name = dec.decode(bytes.slice(p + 46, p + 46 + nameLen));
    entries.push({ name, method, compSize, localOff });
    p += 46 + nameLen + extraLen + commentLen;
  }
  const useful = entries.filter(e => e.name && !e.name.startsWith('__MACOSX/'));
  const roots = [...new Set(useful.map(e => e.name.split('/')[0]))];
  const strip = roots.length === 1 && useful.some(e => e.name.includes('/')) ? roots[0] + '/' : '';
  const folders = [], importedFiles = [];
  for (const e of useful) {
    const path = cleanPath(e.name.startsWith(strip) ? e.name.slice(strip.length) : e.name);
    if (!path) continue;
    if (e.name.endsWith('/')) { folders.push(path); continue; }
    const ln = view.getUint16(e.localOff + 26, true), le = view.getUint16(e.localOff + 28, true);
    const start = e.localOff + 30 + ln + le;
    const comp = bytes.slice(start, start + e.compSize);
    let data;
    if (e.method === 0) data = comp;
    else if (e.method === 8 && typeof DecompressionStream !== 'undefined')
      data = new Uint8Array(await new Response(new Blob([comp]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    else throw new Error('ZIP compression is not supported yet');
    const ext = path.split('.').pop().toLowerCase();
    let content;
    if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) {
      let bin = ''; data.forEach(b => bin += String.fromCharCode(b));
      content = 'data:image/' + (ext === 'jpg' ? 'jpeg' : ext) + ';base64,' + btoa(bin);
    } else content = dec.decode(data);
    importedFiles.push({ path, content });
  }
  if (!importedFiles.length) throw new Error('No files in ZIP');
  const np = normProject({ name: file.name.replace(/\.zip$/i, ''), files: importedFiles, folders });
  ws.projects.push(np); activateProject(np.id);
  toast('ZIP importato come progetto: ' + np.name);
}
async function importDevpad(file) {
  const data = JSON.parse(await file.text());
  const list = Array.isArray(data.projects) ? data.projects : data.project ? [data.project] : Array.isArray(data.files) ? [{ name: data.name || file.name.replace(/\.devpad$/i, ''), files: data.files }] : null;
  if (!list) throw new Error('This .devpad file was not recognised');
  const added = list.map((p, i) => { const np = normProject(p, 'Imported project ' + (i + 1)); np.id = uid(); np.files.forEach(f => f.id = uid()); np.open = np.files.slice(0, 1).map(f => f.id); np.activeFileId = np.open[0] || null; ws.projects.push(np); return np; });
  activateProject(added[0].id);
  toast('Importato .devpad v' + (data.version || 1) + ': ' + added.map(p => p.name).join(', '));
}
openChosenFile = async function (file) {
  if (!file) return;
  try {
    if (/\.zip$/i.test(file.name)) await importZip(file);
    else if (/\.(devpad|json)$/i.test(file.name)) await importDevpad(file);
    else addFile((currentFolder ? currentFolder + '/' : '') + file.name, await file.text());
  } catch (e) { toast('Import non riuscito: ' + e.message); log('Import non riuscito: ' + e.message); }
};

/* ---------- Sito live con percorsi relativi nelle cartelle ---------- */
function resolveRef(ref, fromPath) {
  let r = String(ref || '').split('#')[0].split('?')[0];
  try { r = decodeURIComponent(r); } catch (e) {}
  if (!r || /^(https?:|data:|blob:|mailto:|tel:|javascript:)/i.test(r)) return '';
  if (r.startsWith('/')) return cleanPath(r);
  return cleanPath((dirOf(fromPath) ? dirOf(fromPath) + '/' : '') + r);
}
function cssWithUrls(css, cssPath) {
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (m, quote, ref) => {
    const target = fileByPath(resolveRef(ref, cssPath));
    if (!target) return m;
    if (target.content.startsWith('data:')) return 'url(' + target.content + ')';
    if (target.path.endsWith('.svg')) return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(target.content) + '")';
    return m;
  });
}
buildSite = function () {
  syncFromEditor();
  const p = proj();
  const active = fileById(p.activeFileId);
  const entry = fileByPath(siteEntry) || (active && active.path.endsWith('.html') ? active : null) || fileByPath('index.html') || p.files.find(f => f.path.endsWith('.html'));
  if (!entry) return '<!doctype html><html lang="en"><body style="font-family:system-ui;padding:32px"><h1>No HTML page</h1><p>Create index.html or open an .html file.</p></body></html>';
  let html = entry.content, usedCss = false, usedJs = false;
  html = html.replace(/<link\b[^>]*>/gi, tag => {
    const href = (tag.match(/href\s*=\s*["']([^"']+)["']/i) || [])[1];
    const target = href && fileByPath(resolveRef(href, entry.path));
    if (target && target.path.endsWith('.css')) { usedCss = true; return '<style>/* ' + target.path + ' */\n' + cssWithUrls(target.content, target.path) + '<\/style>'; }
    return tag;
  });
  html = html.replace(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>\s*<\/script>/gi, (tag, src) => {
    const target = fileByPath(resolveRef(src, entry.path));
    if (target && target.path.endsWith('.js')) { usedJs = true; return '<script>/* ' + target.path + ' */\n' + target.content.replace(/<\/script/gi, '<\\/script') + '\n<\/script>'; }
    return tag;
  });
  html = html.replace(/(<img\b[^>]*\bsrc\s*=\s*["'])([^"']+)(["'])/gi, (m, a, src, b) => {
    const target = fileByPath(resolveRef(src, entry.path));
    if (target && target.content.startsWith('data:')) return a + target.content + b;
    if (target && target.path.endsWith('.svg')) return a + 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(target.content) + b;
    return m;
  });
  html = html.replace(/(<a\b[^>]*\bhref\s*=\s*["'])([^"']+\.html(?:[?#][^"']*)?)(["'])/gi, (m, a, href, b) => {
    const target = fileByPath(resolveRef(href, entry.path));
    return target ? a + '#' + b + ' data-devpad-page="' + escapeHtml(target.path) + '"' : m;
  });
  if (!usedCss) {
    const css = p.files.filter(f => f.path.endsWith('.css')).map(f => '/* ' + f.path + ' */\n' + cssWithUrls(f.content, f.path)).join('\n');
    if (css) html = html.includes('</head>') ? html.replace('</head>', '<style>' + css + '<\/style></head>') : '<style>' + css + '<\/style>' + html;
  }
  if (!usedJs) {
    const js = p.files.filter(f => f.path.endsWith('.js')).map(f => '/* ' + f.path + ' */\n' + f.content.replace(/<\/script/gi, '<\\/script')).join('\n');
    if (js) html = html.includes('</body>') ? html.replace('</body>', '<script>' + js + '<\/script></body>') : html + '<script>' + js + '<\/script>';
  }
  const nav = '<script>document.addEventListener("click",function(e){var a=e.target.closest("[data-devpad-page]");if(a){e.preventDefault();parent.postMessage({devpadNavigate:a.getAttribute("data-devpad-page")},"*");}});<\/script>';
  return html.includes('</body>') ? html.replace('</body>', nav + '</body>') : html + nav;
};
window.addEventListener('message', e => {
  if (e.data && e.data.devpadNavigate && fileByPath(e.data.devpadNavigate)) {
    siteEntry = cleanPath(e.data.devpadNavigate);
    if (typeof renderSitePreview === 'function') renderSitePreview();
    log('localhost: /' + siteEntry);
  }
});

/* ---------- Avvio v0.4 ---------- */
loadWS(); syncGlobal();
const sub = document.querySelector('header .sub'); if (sub) sub.textContent = 'v1.2.1 beta · workspace';
document.querySelectorAll('aside h3').forEach(h => { if (/file aperti/i.test(h.textContent)) h.textContent = 'Explorer'; });
renderWorkspace();
const input = q('openFile');
if (input) { input.accept = '.devpad,.json,.zip,.html,.css,.js,.py,.md,.txt,.svg,text/*'; input.onchange = () => { openChosenFile(input.files[0]); input.value = ''; }; }
['newBtn', 'newBtn2', 'emptyNewBtn'].forEach(id => { if (q(id)) q(id).onclick = () => newFile(); });
if (q('renameBtn')) q('renameBtn').onclick = () => renameFile();
if (q('deleteBtn')) q('deleteBtn').onclick = () => deleteActive();
if (q('duplicateBtn')) q('duplicateBtn').onclick = () => duplicateActive();
if (q('saveProjectBtn')) q('saveProjectBtn').onclick = () => saveProject();
if (q('resetBtn')) q('resetBtn').onclick = async () => {
  const ok = await showDialog({ title: 'Reset examples?', label: 'Type RESET to confirm', value: '', hint: 'Active project files will be replaced by examples.', okText: 'Reset', danger: true });
  if (ok !== 'RESET') return;
  loadExamples();
  const p = proj(); p.files = files.map(f => normFile({ path: f.name, content: f.content })); p.folders = [];
  p.open = p.files.map(f => f.id); p.activeFileId = p.open[0] || null; syncGlobal();
  if (p.activeFileId) origSwitch(p.activeFileId);
  renderChrome(); saveWS();
};
document.addEventListener('click', e => {
  const close = e.target.closest('[data-close]');
  if (close) { e.stopPropagation(); closeFile(close.dataset.close); return; }
  const tab = e.target.closest('[data-tab]');
  if (tab) { switchTo(tab.dataset.tab); return; }
  if (e.target.closest('[data-closeall]')) { window.closeAllEditors(); return; }
  if (e.target.closest('[data-newtab]')) { newFile(); return; }
  const fileEl = e.target.closest('[data-file]');
  if (fileEl) { switchTo(fileEl.dataset.file); if (window.innerWidth < 760 && q('sidebar')) q('sidebar').classList.remove('open'); return; }
  const folderEl = e.target.closest('[data-folder]');
  if (folderEl) { const path = folderEl.dataset.folder; currentFolder = path; collapsed.has(path) ? collapsed.delete(path) : collapsed.add(path); renderChrome(); return; }
  const crumb = e.target.closest('[data-crumb]');
  if (crumb) { currentFolder = crumb.dataset.crumb; if (currentFolder) collapsed.delete(currentFolder); renderChrome(); }
});
const p0 = proj();
currentFolder = p0.activeFileId && fileById(p0.activeFileId) ? dirOf(fileById(p0.activeFileId).path) : '';
if (p0.activeFileId) origSwitch(p0.activeFileId); else editor.value = '';
renderChrome(); saveWS();
log('DevPad v1.2.1 beta — workspace with projects, folders and ZIP ready.');
})();
