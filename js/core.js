'use strict';
const $=id=>document.getElementById(id);
const editor=$('editor'),output=$('output'),canvas=$('canvas'),ctx=canvas.getContext('2d');
const EXAMPLES=[
{name:'Welcome.md',content:'# Welcome to DevPad 👋\n\nDevPad is a free, open-source, VS Code-style editor built for iPad and every kind of tablet.\n\n## Start here\n- Tap **New file** on the empty screen, or press Ctrl/Cmd+K for the Command Palette\n- Open **Explorer** (top icon in the left bar) for projects, files and EXAMPLES\n- Open **Preview** (split-screen icon in the left bar) to see your website or JES image on the right\n- Run Python and JES image examples from EXAMPLES\n- Build websites with HTML, CSS and JavaScript\n'},
{name:'main.py',content:'# JES starter: pick a photo, change it, show the result\npic = makePicture(pickAFile())\n\nfor pixel in getPixels(pic):\n    setRed(pixel, 255 - getRed(pixel))\n\nshow(pic)\nprint("Done")\n'},
{name:'black_and_white.py',content:'# JES example: black and white\npic = makePicture(pickAFile())\n\nfor pixel in getPixels(pic):\n    media = (getRed(pixel) + getGreen(pixel) + getBlue(pixel)) // 3\n    setRed(pixel, media)\n    setGreen(pixel, media)\n    setBlue(pixel, media)\n\nshow(pic)\nprint("Done: black and white image")\n'},
{name:'negative.py',content:'# JES example: photo negative\npic = makePicture(pickAFile())\n\nfor pixel in getPixels(pic):\n    setRed(pixel, 255 - getRed(pixel))\n    setGreen(pixel, 255 - getGreen(pixel))\n    setBlue(pixel, 255 - getBlue(pixel))\n\nshow(pic)\nprint("Done: negative image")\n'},
{name:'red_only.py',content:'# JES example: keep only the red channel\npic = makePicture(pickAFile())\n\nfor pixel in getPixels(pic):\n    setGreen(pixel, 0)\n    setBlue(pixel, 0)\n\nshow(pic)\nprint("Done: red channel only")\n'},
{name:'brighten.py',content:'# JES example: brighten the photo\npic = makePicture(pickAFile())\n\nfor pixel in getPixels(pic):\n    setRed(pixel, min(255, getRed(pixel) + 45))\n    setGreen(pixel, min(255, getGreen(pixel) + 45))\n    setBlue(pixel, min(255, getBlue(pixel) + 45))\n\nshow(pic)\nprint("Done: brighter photo")\n'}
,{name:'rainbow_gradient.py',content:'# JES example: rainbow gradient\npic = makePicture(pickAFile())\nw = getWidth(pic)\nh = getHeight(pic)\n\nfor pixel in getPixels(pic):\n    x = getX(pixel)\n    y = getY(pixel)\n    setRed(pixel, x * 255 // w)\n    setGreen(pixel, y * 255 // h)\n    setBlue(pixel, (x + y) * 255 // (w + h))\n\nshow(pic)\nprint("Rainbow gradient")\n'}
,{name:'sudoku.py',content:'# Real Python example: solve a Sudoku\nboard = [\n    [5,3,0,0,7,0,0,0,0],\n    [6,0,0,1,9,5,0,0,0],\n    [0,9,8,0,0,0,0,6,0],\n    [8,0,0,0,6,0,0,0,3],\n    [4,0,0,8,0,3,0,0,1],\n    [7,0,0,0,2,0,0,0,6],\n    [0,6,0,0,0,0,2,8,0],\n    [0,0,0,4,1,9,0,0,5],\n    [0,0,0,0,8,0,0,7,9]\n]\n\ndef valid(row, col, num):\n    return (\n        num not in board[row]\n        and num not in [board[r][col] for r in range(9)]\n        and num not in [board[r][c] for r in range(row - row % 3, row - row % 3 + 3) for c in range(col - col % 3, col - col % 3 + 3)]\n    )\n\ndef solve():\n    for row in range(9):\n        for col in range(9):\n            if board[row][col] == 0:\n                for num in range(1, 10):\n                    if valid(row, col, num):\n                        board[row][col] = num\n                        if solve():\n                            return True\n                        board[row][col] = 0\n                return False\n    return True\n\nsolve()\nfor row in board:\n    print(row)\nprint("Sudoku solved")\n'}
];
const SITE_FILES=[
{name:'index.html',content:`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>My website</title>
<link rel="stylesheet" href="style.css">
<script src="script.js" defer><\/script>
</head>
<body>
<main class="card">
<p class="eyebrow">DEVPAD · WEBSITE</p>
<h1>Hello from my website 👋</h1>
<p>Edit <strong>index.html</strong>, <strong>style.css</strong> or <strong>script.js</strong>: live preview updates while you type.</p>
<button id="greet" type="button">Say hello</button>
<p id="message">Press the button.</p>
</main>
</body>
</html>
`},
{name:'style.css',content:`* { box-sizing: border-box; }
body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  font-family: system-ui, -apple-system, sans-serif;
  background: linear-gradient(135deg, #0d1117, #1f3a5f);
  color: #17202a;
}
.card {
  width: min(560px, 100%);
  background: #ffffff;
  border-radius: 24px;
  padding: 36px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
}
.eyebrow { letter-spacing: 0.14em; font-size: 12px; font-weight: 800; color: #0969da; }
h1 { margin: 8px 0 12px; font-size: clamp(32px, 7vw, 52px); line-height: 1.05; }
button {
  border: 0; border-radius: 999px; padding: 12px 20px;
  background: #0969da; color: white; font: inherit; font-weight: 700; cursor: pointer;
}
button:hover { background: #0757ba; }
#message { min-height: 1.5em; color: #57606a; }
`},
{name:'script.js',content:`const button = document.getElementById("greet");
const message = document.getElementById("message");
let greetings = 0;

button.addEventListener("click", function () {
  greetings = greetings + 1;
  message.textContent = "Hello! Greetings received: " + greetings;
  console.log("Greeting number " + greetings);
});

console.log("DevPad site ready");
`}
];
let uid=1,files=[],activeId=null,lastSavedAt=null,draftAt=null;
const active=()=>files.find(f=>f.id===activeId)||null;
const isDirty=f=>!!f&&(f.dirtyFlag||f.content!==f.savedContent);
const anyDirty=()=>files.some(isDirty);
const nowTime=()=>new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
const extOf=name=>{const m=String(name).toLowerCase().match(/\.([a-z0-9]+)$/);return m?m[1]:'';};
const isWeb=f=>!!f&&['html','css','js'].includes(extOf(f.name));
const iconFor=name=>({'py':'🐍','html':'🌐','css':'🎨','js':'⚡'}[extOf(name)]||'📄');
const langFor=name=>({'py':'Python / JES','html':'HTML','css':'CSS','js':'JavaScript'}[extOf(name)]||'Testo');
let siteSeeded=false;
function log(t){output.classList.remove('error');output.textContent+=String(t)+'\n';output.scrollTop=output.scrollHeight;}
function uniqueName(name){
  if(!files.some(f=>f.name.toLowerCase()===name.toLowerCase()))return name;
  const dot=name.lastIndexOf('.'),base=dot>0?name.slice(0,dot):name,ext=dot>0?name.slice(dot):'';
  let n=2;while(files.some(f=>f.name.toLowerCase()===(base+'-'+n+ext).toLowerCase()))n++;
  return base+'-'+n+ext;
}
function addFile(name,content,saved){
  const f={id:uid++,name:uniqueName(name),content:content,savedContent:saved?content:'',dirtyFlag:!saved};
  files.push(f);return f;
}
function autosave(){
  try{localStorage.setItem('devpad-v3',JSON.stringify({files:files.map(f=>({name:f.name,content:f.content,savedContent:f.savedContent,dirtyFlag:!!f.dirtyFlag})),active:active()?active().name:null,siteSeeded:siteSeeded}));draftAt=nowTime();}catch(e){}
}
function restore(){
  try{
    const data=JSON.parse(localStorage.getItem('devpad-v3')||localStorage.getItem('devpad-v2')||'null');
    if(data&&Array.isArray(data.files)&&data.files.length){
      data.files.forEach(f=>{const nf=addFile(String(f.name||'file.py'),String(f.content||''),true);nf.savedContent=String(f.savedContent!=null?f.savedContent:f.content||'');nf.dirtyFlag=!!f.dirtyFlag;});
      siteSeeded=!!data.siteSeeded;
if(!siteSeeded){SITE_FILES.forEach(s=>{if(!files.some(f=>f.name.toLowerCase()===s.name))addFile(s.name,s.content,true);});siteSeeded=true;if(files.some(f=>f.name==='index.html'))data.active='index.html';}
const a=files.find(f=>f.name===data.active);activeId=(a||files[0]).id;return true;
    }
  }catch(e){}
  return false;
}
function loadExamples(){
  files=[];activeId=null;
  const a=addFile(EXAMPLES[0].name,EXAMPLES[0].content,true);
  addFile(EXAMPLES[1].name,EXAMPLES[1].content,true);
  SITE_FILES.forEach(s=>addFile(s.name,s.content,true));siteSeeded=true;
const idx=files.find(f=>f.name==='index.html');activeId=(idx||a).id;
}
function renderChrome(){
  const tabs=$('tabs');tabs.innerHTML='';
  files.forEach(f=>{
    const tab=document.createElement('div');
    tab.className='tab'+(f.id===activeId?' active':'');tab.setAttribute('role','tab');tab.title=f.name+(isDirty(f)?' — unsaved changes':'');
    const label=document.createElement('span');label.textContent=iconFor(f.name)+' '+f.name;tab.appendChild(label);
    if(isDirty(f)){const d=document.createElement('span');d.className='dot';d.textContent='●';d.title='Unsaved';tab.appendChild(d);}
    const x=document.createElement('button');x.className='x';x.textContent='×';x.title='Close '+f.name;
    x.onclick=e=>{e.stopPropagation();closeFile(f.id);};tab.appendChild(x);
    tab.onclick=()=>switchTo(f.id);
    tab.ondblclick=()=>{switchTo(f.id);renameFile();};
    tabs.appendChild(tab);
  });
  const plus=document.createElement('button');plus.className='secondary small';plus.id='newTabBtn';plus.textContent='＋';plus.title='New file (Alt+N)';plus.onclick=newFile;tabs.appendChild(plus);
  const list=$('openFiles');list.innerHTML='';
  files.forEach(f=>{
    const b=document.createElement('button');b.className='file'+(f.id===activeId?' active':'');
    b.innerHTML='<span>'+iconFor(f.name)+'</span>';
    const nm=document.createElement('span');nm.className='nm';nm.textContent=f.name;b.appendChild(nm);
    if(isDirty(f)){const d=document.createElement('span');d.className='dot';d.textContent='●';b.appendChild(d);}
    b.onclick=()=>switchTo(f.id);list.appendChild(b);
  });
  const f=active(),has=!!f;
  ['savePyBtn','renameBtn','duplicateBtn','closeBtn','runBtn'].forEach(id=>{$(id).disabled=!has;});
  $('saveProjectBtn').disabled=!files.length;
  $('editorBox').style.display=has?'':'none';$('gutter').style.display=has?'':'none';$('empty').style.display=has?'none':'flex';
  $('fileHint').textContent=has?(f.name+' · '+f.content.split('\n').length+' lines'):'';
  document.title=(has&&isDirty(f)?'● ':'')+(has?f.name+' — ':'')+'DevPad';
  $('savePyBtn').textContent=has&&isWeb(f)?'💾 Save file':'💾 Save .py';
$('runBtn').textContent=has&&isWeb(f)?'▶ Preview':'▶ Run';
$('langState').textContent=has?langFor(f.name):'—';
updateHighlight();
updateStatus();updateGutter();updateFindCount();
}
function updateGutter(){
  const f=active();if(!f){$('gutter').innerHTML='';return;}
  const lines=editor.value.split('\n').length;let html='';
  for(let i=1;i<=lines;i++)html+='<div>'+i+'</div>';
  $('gutter').innerHTML=html;$('gutter').scrollTop=editor.scrollTop;
}
function cursorLineCol(){
  const pos=editor.selectionStart||0,before=editor.value.slice(0,pos);
  return{line:before.split('\n').length,col:pos-before.lastIndexOf('\n')};
}
function updateStatus(){
  const f=active(),lc=cursorLineCol();
  $('cursorPos').textContent='Ln '+lc.line+', Col '+lc.col;
  const ss=$('saveState');
  if(!f){ss.textContent='No file open';ss.className='';}
  else if(isDirty(f)){ss.textContent='● Unsaved: '+f.name;ss.className='dirty';}
  else{ss.textContent='✓ Saved'+(lastSavedAt?' at '+lastSavedAt:'')+': '+f.name;ss.className='';}
  $('draftState').textContent=draftAt?'Draft saved: '+draftAt:'';
}
function switchTo(id){
  const f=files.find(x=>x.id===id);if(!f)return;
  activeId=id;editor.value=f.content;editor.setSelectionRange(0,0);editor.scrollTop=0;editor.scrollLeft=0;
setPreviewMode(isWeb(f)?'site':'image');
  renderChrome();
}
function syncFromEditor(){
  const f=active();if(!f)return;
  f.content=editor.value;autosave();renderChrome();if(isWeb(f))scheduleSitePreview();
}
function newFile(){
  let n=1;while(files.some(f=>f.name==='senza-titolo-'+n+'.py'))n++;
  const f=addFile('senza-titolo-'+n+'.py','# New file Python / JES\npic = makePicture(pickAFile())\n\n# Scrivi qui il tuo codice, poi premi Run.\n\nshow(pic)\n',false);
  switchTo(f.id);autosave();renderChrome();editor.focus();
  log('New file: '+f.name);
}
function newSite(){
SITE_FILES.forEach(s=>{if(!files.some(f=>f.name.toLowerCase()===s.name))addFile(s.name,s.content,true);});
siteSeeded=true;const idx=files.find(f=>f.name.toLowerCase()==='index.html');
if(idx)switchTo(idx.id);autosave();renderChrome();editor.focus();
log('Website opened: index.html, style.css e script.js are linked. Live preview on simulated localhost.');
}
function openExample(i){
  const ex=EXAMPLES[i],existing=files.find(f=>f.name===ex.name);
  if(existing){switchTo(existing.id);return;}
  const f=addFile(ex.name,ex.content,true);switchTo(f.id);autosave();renderChrome();
  log('Example opened: '+f.name);
}
function cleanName(name){
  name=String(name||'').trim().replace(/[\\\/:*?"<>|]/g,'-');
  if(!name)return '';
  if(!/\.[A-Za-z0-9]+$/.test(name))name+='.py';
  return name;
}
async function renameFile(){
  const f=active();if(!f)return;
  const answer=await showDialog({title:'Rename file',message:'New file name:',input:f.name,ok:'Rename'});if(answer===null)return;
  const name=cleanName(answer);
  if(!name){await showDialog({title:'Nome non valido',message:'Scrivi un nome per il file.',ok:'OK',cancel:false});return;}
  if(files.some(x=>x.id!==f.id&&x.name.toLowerCase()===name.toLowerCase())){await showDialog({title:'Nome gia usato',message:'Esiste gia un file chiamato '+name,ok:'OK',cancel:false});return;}
  if(name!==f.name){f.name=name;f.dirtyFlag=true;autosave();renderChrome();setPreviewMode(isWeb(f)?'site':'image');log('File renamed: '+name+' (unsaved)');}
}
function duplicateFile(){
  const f=active();if(!f)return;
  const dot=f.name.lastIndexOf('.'),base=dot>0?f.name.slice(0,dot):f.name,ext=dot>0?f.name.slice(dot):'.py';
  const copy=addFile(base+'-copia'+ext,f.content,false);
  switchTo(copy.id);autosave();renderChrome();log('Duplicatete created: '+copy.name+' (unsaved)');
}
async function closeFile(id){
  const f=files.find(x=>x.id===id);if(!f)return;
  if(isDirty(f)&&!(await showDialog({title:'Close tab',message:'"'+f.name+'" has unsaved changes. Close it anyway?',ok:'Close anyway'})))return;
  const idx=files.indexOf(f);files.splice(idx,1);
  if(activeId===id){
    const next=files[Math.min(idx,files.length-1)];
    if(next){switchTo(next.id);}else{activeId=null;editor.value='';renderChrome();}
  }else renderChrome();
  autosave();renderChrome();log('Tab closed: '+f.name);
}
function download(name,content,type){
  const blob=content instanceof Blob?content:new Blob([content],{type:type||'text/plain;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
function savePy(){
  const f=active();if(!f)return;
  f.content=editor.value;
  download(f.name,f.content,({'html':'text/html','css':'text/css','js':'text/javascript','py':'text/x-python'}[extOf(f.name)]||'text/plain')+';charset=utf-8');
  f.savedContent=f.content;f.dirtyFlag=false;lastSavedAt=nowTime();
  autosave();renderChrome();log('Saved '+f.name+' at '+lastSavedAt+'.');
}
async function saveProject(){
  if(!files.length)return;
  const f=active();if(f)f.content=editor.value;
  const answer=await showDialog({title:'Save project',message:'Project name (.devpad):',input:'progetto-devpad',ok:'Save project'});if(answer===null)return;
  const name=(cleanName(answer).replace(/\.py$/i,'')||'progetto-devpad')+'.devpad';
  const project={app:'DevPad',version:3,active:f?f.name:null,files:files.map(x=>({name:x.name,content:x.content}))};
  download(name,JSON.stringify(project,null,2),'application/json;charset=utf-8');
  files.forEach(x=>{x.savedContent=x.content;x.dirtyFlag=false;});
  lastSavedAt=nowTime();autosave();renderChrome();
  log('Project saved: '+name+' ('+files.length+' file). Reopen it with Open…');
}
function openChosenFile(file){
  file.text().then(async text=>{
    let project=null;
    try{const parsed=JSON.parse(text);if(parsed&&parsed.app==='DevPad'&&Array.isArray(parsed.files))project=parsed;}catch(e){}
    if(project){
      if(anyDirty()&&!(await showDialog({title:'Open project',message:'You have unsaved changes. Open the project and replace current tabs?',ok:'Open anyway'})))return;
      files=[];activeId=null;
      project.files.forEach(pf=>addFile(cleanName(pf.name)||'file.py',String(pf.content||''),true));
      if(!files.length)addFile('main.py','',true);
      siteSeeded=true;const a=files.find(x=>x.name===project.active);switchTo((a||files[0]).id);
      lastSavedAt=nowTime();autosave();renderChrome();
      log('Project opened: '+file.name+' ('+files.length+' file).');
    }else{
      const f=addFile(cleanName(file.name)||'file.py',text,true);
      switchTo(f.id);autosave();renderChrome();log('File opened: '+f.name);
    }
  }).catch(()=>{output.classList.add('error');output.textContent='Could not read '+file.name+'. Try another file.';});
}
/* Find and replace */
function toggleFind(showReplace){
  $('findBar').classList.add('open');
  const sel=editor.value.slice(editor.selectionStart,editor.selectionEnd);
  if(sel&&sel.indexOf('\n')<0)$('findInput').value=sel;
  updateFindCount();
  (showReplace?$('replaceInput'):$('findInput')).focus();
  $('findInput').select();
}
function closeFind(){$('findBar').classList.remove('open');editor.focus();}
function findMatches(){
  const q=$('findInput').value;if(!q)return[];
  const hay=$('caseCheck').checked?editor.value:editor.value.toLowerCase();
  const needle=$('caseCheck').checked?q:q.toLowerCase();const out=[];let i=0;
  while((i=hay.indexOf(needle,i))>=0){out.push(i);i+=Math.max(1,needle.length);}
  return out;
}
function updateFindCount(){
  if(!$('findBar').classList.contains('open'))return;
  const q=$('findInput').value,n=findMatches().length;
  $('findCount').textContent=q?(n?n+(n===1?' match':' matches'):'Nessuna match'):'';
}
function findNext(){
  const q=$('findInput').value,matches=findMatches();
  if(!q||!matches.length){updateFindCount();return;}
  const from=editor.selectionEnd;
  const idx=matches.find(m=>m>=from);
  const start=idx===undefined?matches[0]:idx;
  editor.focus();editor.setSelectionRange(start,start+q.length);updateStatus();
}
function replaceOne(){
  const q=$('findInput').value;if(!q)return;
  const sel=editor.value.slice(editor.selectionStart,editor.selectionEnd);
  const same=$('caseCheck').checked?sel===q:sel.toLowerCase()===q.toLowerCase();
  if(!same){findNext();return;}
  const start=editor.selectionStart;
  editor.setRangeText($('replaceInput').value,start,editor.selectionEnd,'end');
  syncFromEditor();findNext();
}
function replaceAll(){
  const q=$('findInput').value;if(!q)return;
  const matches=findMatches();if(!matches.length){updateFindCount();return;}
  let text=editor.value;
  for(let i=matches.length-1;i>=0;i--)text=text.slice(0,matches[i])+$('replaceInput').value+text.slice(matches[i]+q.length);
  editor.value=text;syncFromEditor();
  log('Sostituite '+matches.length+' matches di "'+q+'".');updateFindCount();
}
/* Foto e anteprima */
let sourceData=null,lastPic=null;
function rememberSource(){sourceData=ctx.getImageData(0,0,canvas.width,canvas.height);}
function demoImage(){
  canvas.width=640;canvas.height=420;
  const g=ctx.createLinearGradient(0,0,640,420);g.addColorStop(0,'#06b6d4');g.addColorStop(.5,'#7c3aed');g.addColorStop(1,'#ec4899');
  ctx.fillStyle=g;ctx.fillRect(0,0,640,420);
  ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(470,105,58,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#22c55e';ctx.beginPath();ctx.moveTo(0,420);ctx.lineTo(210,210);ctx.lineTo(390,420);ctx.closePath();ctx.fill();
  ctx.fillStyle='white';ctx.font='bold 34px sans-serif';ctx.fillText('DevPad',34,66);
  rememberSource();
}
$('demoBtn').onclick=()=>{demoImage();log('Foto demo ripristinata.');};
$('photo').onchange=e=>{
  const file=e.target.files[0];if(!file)return;
  const img=new Image();
  img.onload=()=>{
    const scale=Math.min(800/img.width,800/img.height,1);
    canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
    ctx.drawImage(img,0,0,canvas.width,canvas.height);rememberSource();
    URL.revokeObjectURL(img.src);log('Photo loaded: '+file.name+' ('+canvas.width+'×'+canvas.height+'). Edit and watch the live preview; press Run for Python/JES.');
  };
  img.onerror=()=>{output.classList.add('error');output.textContent='Could not load this image. Try a JPG or PNG photo.';};
  img.src=URL.createObjectURL(file);e.target.value='';
};
$('downloadBtn').onclick=()=>{canvas.toBlob(b=>{if(b)download('risultato-devpad.png',b);},'image/png');};
/* Mini interprete Python/JES, incluso nella pagina: zero script esterni */
function clamp(v){return Math.max(0,Math.min(255,Math.round(Number(v)||0)));}
function makeEnv(){
  const env={True:true,False:false,None:null,min:Math.min,max:Math.max,abs:Math.abs,round:Math.round,int:v=>Math.trunc(Number(v)),float:Number,str:String,len:v=>v.length};
  env.range=function(a,b,c){let s=0,e=a,step=c||1;if(b!==undefined){s=a;e=b;}const out=[];if(step>0){for(let i=s;i<e;i+=step)out.push(i);}else if(step<0){for(let i=s;i>e;i+=step)out.push(i);}return out;};
  env.pickAFile=()=>'foto';
  env.makePicture=function(){
    const data=new ImageData(new Uint8ClampedArray(sourceData.data),sourceData.width,sourceData.height);
    const pic={width:sourceData.width,height:sourceData.height,data:data};lastPic=pic;return pic;
  };
  env.makeEmptyPicture=function(w,h){const pic={width:w,height:h,data:new ImageData(w,h)};lastPic=pic;return pic;};
  env.getPixels=pic=>{const out=[];for(let i=0;i<pic.width*pic.height;i++)out.push({pic:pic,i:i,x:i%pic.width,y:Math.floor(i/pic.width)});return out;};
  env.getPixel=(pic,x,y)=>({pic:pic,i:y*pic.width+x,x:x,y:y});
  env.getWidth=pic=>pic.width;env.getHeight=pic=>pic.height;
  env.getX=p=>p.x;env.getY=p=>p.y;
  env.getRed=p=>p.pic.data.data[p.i*4];env.getGreen=p=>p.pic.data.data[p.i*4+1];env.getBlue=p=>p.pic.data.data[p.i*4+2];
  env.setRed=(p,v)=>{p.pic.data.data[p.i*4]=clamp(v);};
  env.setGreen=(p,v)=>{p.pic.data.data[p.i*4+1]=clamp(v);};
  env.setBlue=(p,v)=>{p.pic.data.data[p.i*4+2]=clamp(v);};
  env.show=pic=>{canvas.width=pic.width;canvas.height=pic.height;ctx.putImageData(pic.data,0,0);lastPic=pic;};
  env.print=function(){log(Array.from(arguments).map(v=>v===null?'None':String(v)).join(' '));};
  return env;
}
function stripComment(line){
  let quote=null;
  for(let i=0;i<line.length;i++){
    const ch=line[i];
    if(quote){if(ch===quote&&line[i-1]!=='\\')quote=null;}
    else if(ch==='"'||ch==="'")quote=ch;
    else if(ch==='#')return line.slice(0,i);
  }
  return line;
}
function parse(code){
  return code.replace(/\t/g,'    ').split('\n').map((raw,idx)=>{
    const text=stripComment(raw).replace(/\s+$/,'');
    return{indent:text.match(/^ */)[0].length,text:text.trim(),line:idx+1};
  }).filter(n=>n.text);
}
function blockAfter(nodes,i){
  const indent=nodes[i].indent,block=[];let j=i+1;
  while(j<nodes.length&&nodes[j].indent>indent){block.push(nodes[j]);j++;}
  return{block:block,next:j};
}
function splitArgs(s){
  const out=[];let depth=0,quote=null,start=0;
  for(let i=0;i<s.length;i++){
    const ch=s[i];
    if(quote){if(ch===quote&&s[i-1]!=='\\')quote=null;continue;}
    if(ch==='"'||ch==="'")quote=ch;
    else if('([{'.indexOf(ch)>=0)depth++;
    else if(')]}'.indexOf(ch)>=0)depth--;
    else if(ch===','&&depth===0){out.push(s.slice(start,i).trim());start=i+1;}
  }
  const last=s.slice(start).trim();if(last)out.push(last);
  return out;
}
function pyToJs(expr){
  const parts=expr.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g);
  return parts.map((part,idx)=>{
    if(idx%2===1)return part;
    let s=part.replace(/\band\b/g,'&&').replace(/\bor\b/g,'||').replace(/\bnot\b/g,'!');
    let prev;
    s=s.replace(/\/\//g,'/');
    return s;
  }).join('');
}
function evalExpr(expr,env){
  return new Function('env','with(env){return ('+pyToJs(expr)+');}')(env);
}
function execBlock(nodes,env){
  let i=0;
  while(i<nodes.length){
    const node=nodes[i],t=node.text;
    try{
      if(/^(import\s|from\s+\S+\s+import\s)/.test(t)){i++;continue;}
      let m=t.match(/^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*:$/);
      if(m){
        const params=m[2].split(',').map(s=>s.trim()).filter(Boolean);
        const got=blockAfter(nodes,i),body=got.block;
        env[m[1]]=function(){
          const local=Object.create(env);
          params.forEach((p,idx)=>{local[p]=arguments[idx];});
          try{execBlock(body,local);}catch(e){if(e&&e.__devpadReturn)return e.value;throw e;}
          return null;
        };
        i=got.next;continue;
      }
      if(t==='return'||/^return\s/.test(t))throw{__devpadReturn:true,value:t==='return'?null:evalExpr(t.slice(6).trim(),env)};
      if(/^for\s/.test(t)){
        m=t.match(/^for\s+([A-Za-z_]\w*)\s+in\s+(.+):$/);
        if(!m)throw new Error('Invalid for loop: '+t);
        const got=blockAfter(nodes,i),items=evalExpr(m[2],env);
        for(const item of items){env[m[1]]=item;execBlock(got.block,env);}
        i=got.next;continue;
      }
      if(/^while\s/.test(t)){
        m=t.match(/^while\s+(.+):$/);if(!m)throw new Error('Invalid while loop: '+t);
        const got=blockAfter(nodes,i);let guard=0;
        while(evalExpr(m[1],env)){if(++guard>200000)throw new Error('While loop ran too long and was stopped for safety');execBlock(got.block,env);}
        i=got.next;continue;
      }
      if(/^if\s/.test(t)){
        const branches=[];let j=i;
        while(j<nodes.length&&nodes[j].indent===node.indent&&/^(if|elif|else)\b/.test(nodes[j].text)){
          const head=nodes[j].text,got=blockAfter(nodes,j);
          const cond=head.startsWith('else')?null:head.replace(/^(if|elif)\s+/,'').replace(/:$/,'');
          branches.push({cond:cond,block:got.block});j=got.next;
          if(head.startsWith('else'))break;
        }
        for(const branch of branches){if(branch.cond===null||evalExpr(branch.cond,env)){execBlock(branch.block,env);break;}}
        i=j;continue;
      }
      if(/^(elif|else)\b/.test(t))throw new Error('"'+t.split(' ')[0]+'" without a matching if before it');
      m=t.match(/^([A-Za-z_]\w*)\s*(\+|-|\*|\/|%)?=\s*(.+)$/);
      if(m&&t.indexOf('==')<0){
        const value=evalExpr(m[3],env);
        if(m[2]){const cur=env[m[1]];env[m[1]]=m[2]==='+'?cur+value:m[2]==='-'?cur-value:m[2]==='*'?cur*value:m[2]==='/'?cur/value:cur%value;}
        else env[m[1]]=value;
        i++;continue;
      }
      evalExpr(t,env);i++;
    }catch(e){
      if(e&&e.__devpadReturn)throw e;
      if(e&&e.__devpadLine)throw e;
      const err=new Error(e&&e.message?e.message:String(e));err.__devpadLine=node.line;throw err;
    }
  }
}
function run(){
  const f=active();if(!f)return;
  f.content=editor.value;
  if(isWeb(f)){setPreviewMode('site',false);renderSitePreview(true);log('Preview updated: '+f.name+' on simulated localhost ('+nowTime()+').');return;}
output.classList.remove('error');output.textContent='';
  lastPic=null;
  if(sourceData){canvas.width=sourceData.width;canvas.height=sourceData.height;ctx.putImageData(sourceData,0,0);}
  try{
    execBlock(parse(f.content),makeEnv());
    if(lastPic){canvas.width=lastPic.width;canvas.height=lastPic.height;ctx.putImageData(lastPic.data,0,0);}
    log('✓ Run completato: '+f.name+' ('+nowTime()+')');
  }catch(e){
    output.classList.add('error');
    output.textContent='Error'+(e.__devpadLine?' on line '+e.__devpadLine:'')+' in '+f.name+': '+(e.message||e)+'\nCheck that line, fix it, then press Run again.';
    if(e.__devpadLine){
      const lines=editor.value.split('\n');let pos=0;
      for(let k=0;k<e.__devpadLine-1&&k<lines.length;k++)pos+=lines[k].length+1;
      editor.focus();editor.setSelectionRange(pos,pos+(lines[e.__devpadLine-1]||'').length);updateStatus();
    }
  }
}
/* Finestra di dialogo interna: niente prompt/confirm del browser */ let dialogResolve=null; function showDialog(opts){return new Promise(res=>{dialogResolve=res;$('dialogTitle').textContent=opts.title;$('dialogMessage').textContent=opts.message||'';const inp=$('dialogInput');inp.style.display=opts.input!==undefined?'':'none';inp.value=opts.input||'';$('dialogOk').textContent=opts.ok||'OK';$('dialogCancel').style.display=opts.cancel===false?'none':'';$('dialog').classList.add('open');setTimeout(()=>{if(opts.input!==undefined){inp.focus();inp.select();}else $('dialogOk').focus();},30);});} function closeDialog(value){$('dialog').classList.remove('open');if(dialogResolve){const r=dialogResolve;dialogResolve=null;r(value);}} /* Eventi */
const examplesBox=$('examples');
EXAMPLES.forEach((ex,i)=>{
  const b=document.createElement('button');b.className='file';
  b.innerHTML='<span>'+iconFor(ex.name)+'</span>';const nm=document.createElement('span');nm.className='nm';nm.textContent=ex.name;b.appendChild(nm);
  b.onclick=()=>openExample(i);examplesBox.appendChild(b);
});
editor.addEventListener('input',syncFromEditor);
editor.addEventListener('scroll',()=>{$('gutter').scrollTop=editor.scrollTop;syncHighlightScroll();});
['keyup','click','select'].forEach(ev=>editor.addEventListener(ev,updateStatus));
/* Snippet, tag automatici e coppie di parentesi */
editor.addEventListener('keydown',e=>{
const f=active();if(!f||e.ctrlKey||e.metaKey||e.altKey)return;
const start=editor.selectionStart,end=editor.selectionEnd;
if(start!==end)return;
const before=editor.value.slice(0,start),after=editor.value.slice(end);
const ext=extOf(f.name);
if(e.key==='Tab'&&!e.shiftKey){
const m=before.match(/(!|[A-Za-z][\w-]*)$/);
if(m){
const word=m[1],snippet=snippetFor(ext,word,before);
if(snippet){
e.preventDefault();e.stopImmediatePropagation();
const marker=snippet.indexOf('|'),text=snippet.replace('|','');
editor.setRangeText(text,start-word.length,end,'end');
const pos=start-word.length+(marker<0?text.length:marker);
editor.setSelectionRange(pos,pos);syncFromEditor();return;
}
}
}
if(e.key==='Enter'){
const lineStart=before.lastIndexOf('\n')+1;
const indent=(before.slice(lineStart).match(/^ */)||[''])[0];
if(ext==='html'&&before.endsWith('>')&&after.startsWith('</')){
e.preventDefault();e.stopImmediatePropagation();
editor.setRangeText('\n'+indent+'    \n'+indent,start,end,'end');
const pos=start+1+indent.length+4;editor.setSelectionRange(pos,pos);syncFromEditor();return;
}
if((ext==='css'||ext==='js')&&before.trimEnd().endsWith('{')){
e.preventDefault();e.stopImmediatePropagation();
const closing=after.startsWith('}')?'\n'+indent:'';
editor.setRangeText('\n'+indent+'    '+closing,start,end,'end');
const pos=start+1+indent.length+4;editor.setSelectionRange(pos,pos);syncFromEditor();return;
}
}
if(ext==='html'&&e.key==='>'){
const m=(before+'>').match(/<([A-Za-z][\w-]*)(\s[^<>]*)?>$/);
const voids=['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr'];
if(m&&!voids.includes(m[1].toLowerCase())&&!before.endsWith('/')&&!after.startsWith('</'+m[1]+'>')){
e.preventDefault();e.stopImmediatePropagation();
editor.setRangeText('></'+m[1]+'>',start,end,'end');
editor.setSelectionRange(start+1,start+1);syncFromEditor();return;
}
}
if(isWeb(f)&&(')]}'.includes(e.key)||e.key==='"'||e.key==="'"||e.key==='`')&&after.startsWith(e.key)){
e.preventDefault();e.stopImmediatePropagation();
editor.setSelectionRange(start+1,start+1);return;
}
const pairs={'(' :')','[':']','{':'}','"':'"',"'":"'",'`':'`'};
if(isWeb(f)&&pairs[e.key]){
const prev=before.slice(-1),next=after.slice(0,1);
const quote=e.key==='"'||e.key==="'"||e.key==='`';
if(!quote||(!/[\w]/.test(prev)&&(!next||/[\s)\]}>,;:]/.test(next)))){
e.preventDefault();e.stopImmediatePropagation();
editor.setRangeText(e.key+pairs[e.key],start,end,'end');
editor.setSelectionRange(start+1,start+1);syncFromEditor();return;
}
}
});
editor.addEventListener('keydown',e=>{
  if(e.key==='Tab'){
    e.preventDefault();
    const start=editor.selectionStart,end=editor.selectionEnd;
    if(!e.shiftKey&&start===end){editor.setRangeText('    ',start,end,'end');}
    else{
      const lineStart=editor.value.lastIndexOf('\n',start-1)+1;
      const segment=editor.value.slice(lineStart,end);
      const changed=e.shiftKey?segment.replace(/^ {1,4}/gm,''):segment.replace(/^/gm,'    ');
      editor.setRangeText(changed,lineStart,end,'select');
    }
    syncFromEditor();
  }else if(e.key==='Enter'&&!e.ctrlKey&&!e.metaKey){
    const pos=editor.selectionStart,lineStart=editor.value.lastIndexOf('\n',pos-1)+1;
    const line=editor.value.slice(lineStart,pos),indent=(line.match(/^ */)||[''])[0];
    const extra=/:\s*$/.test(line)?'    ':'';
    if(indent||extra){e.preventDefault();editor.setRangeText('\n'+indent+extra,pos,editor.selectionEnd,'end');syncFromEditor();}
  }
});
document.addEventListener('keydown',e=>{
  const mod=e.ctrlKey||e.metaKey,key=e.key.toLowerCase();
  if(mod&&key==='s'){e.preventDefault();if(e.shiftKey)saveProject();else savePy();}
  else if(mod&&key==='o'){e.preventDefault();$('openFile').click();}
  else if(mod&&key==='f'){e.preventDefault();toggleFind(false);}
  else if(mod&&key==='h'){e.preventDefault();toggleFind(true);}
  else if(mod&&e.key==='Enter'){e.preventDefault();run();}
  else if(e.altKey&&key==='n'){e.preventDefault();newFile();}
  else if(e.altKey&&key==='w'){e.preventDefault();if(activeId)closeFile(activeId);}
  else if(e.key==='Escape'){if($('dialog').classList.contains('open')){$('dialogCancel').click();return;}$('help').classList.remove('open');if($('findBar').classList.contains('open'))closeFind();}
});
window.addEventListener('beforeunload',e=>{if(anyDirty()){e.preventDefault();e.returnValue='';}});
$('newBtn').onclick=newFile;$('newBtn2').onclick=newFile;$('emptyNewBtn').onclick=newFile;
$('openBtn').onclick=()=>$('openFile').click();
$('openFile').onchange=e=>{const file=e.target.files[0];if(file)openChosenFile(file);e.target.value='';};
$('savePyBtn').onclick=savePy;$('saveProjectBtn').onclick=saveProject;
$('renameBtn').onclick=renameFile;$('duplicateBtn').onclick=duplicateFile;
$('closeBtn').onclick=()=>{if(activeId)closeFile(activeId);};
$('runBtn').onclick=run;
$('findBtn').onclick=()=>toggleFind(false);
$('findCloseBtn').onclick=closeFind;
$('findNextBtn').onclick=findNext;
$('replaceBtn').onclick=replaceOne;
$('replaceAllBtn').onclick=replaceAll;
$('findInput').addEventListener('input',updateFindCount);
$('caseCheck').addEventListener('change',updateFindCount);
$('findInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();findNext();}});
$('replaceInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();replaceOne();}});
$('dialogOk').onclick=()=>closeDialog($('dialogInput').style.display==='none'?true:$('dialogInput').value); $('dialogCancel').onclick=()=>closeDialog($('dialogInput').style.display==='none'?false:null); $('dialogInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('dialogOk').click();}}); $('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))$('dialogCancel').click();}); $('helpBtn').onclick=()=>$('help').classList.add('open');
$('helpCloseBtn').onclick=()=>$('help').classList.remove('open');
$('help').addEventListener('click',e=>{if(e.target===$('help'))$('help').classList.remove('open');});
$('menuBtn').onclick=()=>document.body.classList.toggle('showSide');
$('resetBtn').onclick=async()=>{
  if(anyDirty()&&!(await showDialog({title:'Reset examples',message:'You have unsaved changes. Reset examples and lose them?',ok:'Reset'})))return;
  try{localStorage.removeItem('devpad-v3');localStorage.removeItem('devpad-v2');}catch(e){}
  loadExamples();switchTo(activeId);autosave();renderChrome();log('Examples and website restored.');
};
/* Evidenziazione sintassi: none libreria esterna */
function escapeHtml(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function tokSpan(cls,text){return '<span class="tok-'+cls+'">'+escapeHtml(text)+'</span>';}
function highlightHtml(code){
const re=/<\!--[\s\S]*?-->|<!doctype[^>]*>|<\/?[A-Za-z][^>]*>|[^<]+|</gi;
let out='',m;
while((m=re.exec(code))){
const t=m[0];
if(t.startsWith('<'+'!--')||/^<!doctype/i.test(t))out+=tokSpan('c',t);
else if(t.startsWith('<')&&t.length>1){
const name=t.match(/^<\/?[A-Za-z][\w-]*/);
const rest=escapeHtml(t.slice(name[0].length)).replace(/([A-Za-z-]+)(=)("[^"]*"|'[^']*')/g,(all,a,eq,v)=>tokSpan('a',a)+eq+tokSpan('s',v));
out+=tokSpan('t',name[0])+rest;
}else out+=escapeHtml(t);
}
return out;
}
function highlightCode(code,ext){
if(ext==='html')return highlightHtml(code);
let re;
if(ext==='css')re=/\/\*[\s\S]*?\*\/|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|#[0-9a-fA-F]{3,8}\b|@[A-Za-z-]+|-?\d+(?:\.\d+)?(?:px|em|rem|%|vh|vw|vmin|vmax|s|ms|deg|fr)?\b|[A-Za-z-]+(?=\s*:)|[.#][A-Za-z][\w-]*/g;
else if(ext==='js')re=/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b(?:const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|try|catch|finally|throw|typeof|instanceof|in|of|async|await|true|false|null|undefined|this)\b|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$]*(?=\s*\()/g;
else re=/#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:def|return|if|elif|else|for|while|in|not|and|or|True|False|None|import|from|as|class|try|except|finally|with|lambda|pass|break|continue|global|raise|yield)\b|\b\d+(?:\.\d+)?\b|[A-Za-z_]\w*(?=\s*\()/g;
let out='',last=0,m;
while((m=re.exec(code))){
out+=escapeHtml(code.slice(last,m.index));
const t=m[0];let cls;
if(t.startsWith('//')||t.startsWith('/*')||(ext==='py'&&t.startsWith('#')))cls='c';
else if(t[0]==='"'||t[0]==="'"||t[0]==='`')cls='s';
else if(/^-?\d/.test(t)||/^#[0-9a-f]/i.test(t))cls='n';
else if(ext==='css')cls=/^[.#@]/.test(t)?'t':'a';
else if(/^\s*\(/.test(code.slice(m.index+t.length)))cls='f';
else cls='k';
out+=tokSpan(cls,t);last=m.index+t.length;
if(t.length===0)re.lastIndex++;
}
out+=escapeHtml(code.slice(last));
return out;
}
function syncHighlightScroll(){const h=$('highlight');if(h){h.scrollTop=editor.scrollTop;h.scrollLeft=editor.scrollLeft;}}
function updateHighlight(){
const f=active(),box=$('highlightCode');if(!box)return;
box.innerHTML=f?highlightCode(editor.value,extOf(f.name))+'\n ':'';
syncHighlightScroll();
}
function snippetFor(ext,word,before){
if(ext==='html'){
if(word==='!'){
if(before.trim()!=='!')return null;
return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>|</title>\n<link rel="stylesheet" href="style.css">\n<script src="script.js" defer><\/script>\n</head>\n<body>\n\n</body>\n</html>';
}
const special={a:'<a href="|"></a>',img:'<img src="|" alt="">',input:'<input type="text" placeholder="|">',button:'<button type="button">|</button>',ul:'<ul>\n    <li>|</li>\n</ul>',ol:'<ol>\n    <li>|</li>\n</ol>',form:'<form>\n    |\n</form>',link:'<link rel="stylesheet" href="|">',script:'<script src="|"><\/script>',div:'<div class="|"></div>',section:'<section class="|"></section>',span:'<span class="|"></span>'};
if(special[word])return special[word];
const tags=['html','head','body','title','header','footer','main','nav','article','aside','p','h1','h2','h3','h4','h5','h6','li','table','tr','td','th','label','select','option','textarea','strong','em','small','figure','figcaption','video','audio','canvas'];
if(tags.includes(word))return '<'+word+'>|</'+word+'>';
const voids={br:'<br>',hr:'<hr>',meta:'<meta charset="UTF-8">',source:'<source src="|" type="">'};
if(voids[word])return voids[word];
return null;
}
const map={css:{flex:'display: flex;\n|',grid:'display: grid;\n|',center:'display: grid;\nplace-items: center;\n|',media:'@media (max-width: 700px) {\n    |\n}',hover:':hover {\n    |\n}'},js:{log:'console.log(|);',func:'function nome(|) {\n    \n}',arrow:'const nome = (|) => {\n    \n};',query:'document.querySelector("|")',click:'addEventListener("click", function () {\n    |\n});',for:'for (let i = 0; i < |; i++) {\n    \n}',if:'if (|) {\n    \n}'},py:{print:'print(|)',def:'def nome(|):\n    ',for:'for i in range(|):\n    ',if:'if |:\n    '}};
return (map[ext]&&map[ext][word])||null;
}
/* Live website preview: localhost simulato, zero script esterni */
let previewMode='image',livePaused=false,siteTimer=null,siteRendered=false,sitePending=false;
function setPreviewMode(mode,render){
previewMode=mode;
$('sitePreview').style.display=mode==='site'?'flex':'none';
$('imagePreview').style.display=mode==='site'?'none':'';
$('modeSiteBtn').classList.toggle('on',mode==='site');
$('modeImageBtn').classList.toggle('on',mode!=='site');
if(mode==='site'&&render!==false&&(!livePaused||!siteRendered))renderSitePreview(false);
}
function siteFile(name){return files.find(f=>f.name.toLowerCase()===name)||null;}
function consoleHook(){
return '<script>(function(){'+
'function send(type,args){try{parent.postMessage({devpadSiteConsole:true,type:type,text:Array.prototype.map.call(args,function(a){try{return typeof a==="string"?a:JSON.stringify(a);}catch(e){return String(a);}}).join(" ")},"*");}catch(e){}}'+
'["log","info","warn","error"].forEach(function(k){var old=console[k];console[k]=function(){send(k,arguments);if(old)old.apply(console,arguments);};});'+
'window.addEventListener("error",function(e){send("error",[e.message+" (riga "+e.lineno+")"]);});'+
'window.addEventListener("unhandledrejection",function(e){send("error",["Promise: "+e.reason]);});'+
'document.addEventListener("click",function(e){var a=e.target.closest?e.target.closest("a[href]"):null;if(a&&!/^#/.test(a.getAttribute("href"))){e.preventDefault();send("warn",["Link not opened in preview: "+a.getAttribute("href")]);}});'+
'document.addEventListener("submit",function(e){e.preventDefault();send("warn",["Form not submitted in preview."]);});'+
'})();<\/script>';
}
function buildSite(forDownload){
const f=active();if(f&&isWeb(f))f.content=editor.value;
const index=siteFile('index.html');
let html=index?index.content:(f&&extOf(f.name)==='html'?f.content:SITE_FILES[0].content);
const cssFile=siteFile('style.css'),jsFile=siteFile('script.js');
const css=cssFile?cssFile.content:'',js=jsFile?jsFile.content:'';
if(!/<html[\s>]/i.test(html))html='<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>Sito DevPad</title>\n</head>\n<body>\n'+html+'\n</body>\n</html>';
const styleTag='<style>\n'+css.replace(/<\/style/gi,'<\\/style')+'\n</style>';
if(/<link[^>]*href=["'][^"']*style\.css["'][^>]*>/i.test(html))html=html.replace(/<link[^>]*href=["'][^"']*style\.css["'][^>]*>/i,()=>styleTag);
else if(css)html=html.replace(/<\/head>/i,()=>styleTag+'\n</head>');
const scriptTag=(forDownload?'':consoleHook())+'<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n<\/script>';
html=html.replace(/<script[^>]*src=["'][^"']*script\.js["'][^>]*>\s*<\/script>/i,'');
if(js||!forDownload){if(/<\/body>/i.test(html))html=html.replace(/<\/body>/i,()=>scriptTag+'\n</body>');else html+=scriptTag;}
return html;
}
function siteConsoleLine(type,text){
const box=$('siteConsole'),line=document.createElement('div');
if(type==='warn'||type==='error'||type==='sys')line.className=type;
line.textContent=(type==='error'?'✖ ':type==='warn'?'⚠ ':'› ')+text;
box.appendChild(line);box.scrollTop=box.scrollHeight;
}
function updateLiveState(){
$('liveDot').classList.toggle('paused',livePaused);
$('liveBtn').textContent=livePaused?'▶ Riprendi live':'⏸ Pause';
$('liveState').textContent=livePaused?(sitePending?'· in pausa · modifiche in attesa':'· in pausa'):'· live';
}
function renderSitePreview(manual){
const frame=$('siteFrame');if(!frame)return;
$('siteConsole').innerHTML='';
siteConsoleLine('sys','localhost:5500/index.html · '+(manual?'reloaded':'updated')+' at '+nowTime());
frame.srcdoc=buildSite(false);
siteRendered=true;sitePending=false;updateLiveState();
}
function scheduleSitePreview(){
if(previewMode!=='site')return;
if(livePaused){sitePending=true;updateLiveState();return;}
clearTimeout(siteTimer);
siteTimer=setTimeout(()=>renderSitePreview(false),350);
}
function downloadSite(){
const f=active();if(f)f.content=editor.value;
download('sito-devpad.html',buildSite(true),'text/html;charset=utf-8');
log('Sito scaricato come unico file: sito-devpad.html (HTML, CSS e JS uniti).');
}
$('siteBtn').onclick=newSite;
$('modeSiteBtn').onclick=()=>setPreviewMode('site');
$('modeImageBtn').onclick=()=>setPreviewMode('image');
$('liveBtn').onclick=()=>{livePaused=!livePaused;updateLiveState();if(!livePaused)renderSitePreview(false);log(livePaused?'Live preview paused: changes are not applied.':'Live preview resumed.');};
$('reloadSiteBtn').onclick=()=>renderSitePreview(true);
$('downloadSiteBtn').onclick=downloadSite;
$('clearSiteConsoleBtn').onclick=()=>{$('siteConsole').innerHTML='';};
$('expandSiteBtn').onclick=()=>{
const panel=$('previewPanel');
if(document.fullscreenElement)document.exitFullscreen();
else if(panel.requestFullscreen)panel.requestFullscreen().catch(()=>panel.classList.toggle('expanded'));
else panel.classList.toggle('expanded');
};
document.querySelectorAll('.widthBtn').forEach(btn=>{
btn.onclick=()=>{
document.querySelectorAll('.widthBtn').forEach(b=>b.classList.toggle('on',b===btn));
$('siteFrame').style.width=btn.dataset.w==='full'?'100%':btn.dataset.w+'px';
log('Preview width: '+(btn.dataset.w==='full'?'full':btn.dataset.w+' px')+'.');
};
});
window.addEventListener('message',e=>{
if(e.data&&e.data.devpadSiteConsole)siteConsoleLine(e.data.type||'log',String(e.data.text||''));
});
/* Avvio */
demoImage();
if(!restore())loadExamples();
switchTo(activeId);
autosave();renderChrome();
output.textContent='DevPad ready. HTML/CSS/JS websites with live preview and Python/JES. Active tab: '+(active()?active().name:'none')+'. Edit and watch the live preview; press Run for Python/JES.\n';
