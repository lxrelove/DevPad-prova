(() => {
  let realFolder=null,lastHash='';
  const clean=s=>String(s||'Project').replace(/[\\/:*?"<>|]/g,'-').trim()||'Project';
  async function writeTree(root,projects){
    for(const p of projects){
      const dir=await root.getDirectoryHandle(clean(p.name),{create:true});
      for(const f of p.files||[]){
        const parts=String(f.path||f.name||'file.txt').split('/').filter(Boolean);let cur=dir;
        for(const part of parts.slice(0,-1))cur=await cur.getDirectoryHandle(clean(part),{create:true});
        const fh=await cur.getFileHandle(clean(parts.at(-1)||'file.txt'),{create:true});
        const w=await fh.createWritable();await w.write(String(f.content||''));await w.close();
      }
    }
  }
  async function sync(show){
    try{
      const raw=localStorage.getItem('devpad.workspace.v2')||'';if(!raw)return;
      if(raw===lastHash&&!show)return;lastHash=raw;
      const data=JSON.parse(raw),projects=data.projects||[];
      if(navigator.storage?.getDirectory){
        const opfs=await navigator.storage.getDirectory();
        const root=await opfs.getDirectoryHandle('DevPad Projects',{create:true});
        await writeTree(root,projects);
      }
      if(realFolder)await writeTree(realFolder,projects);
      const s=document.getElementById('saveState');if(s)s.textContent='Saved in DevPad Projects ✓';
      if(show)alert('Projects saved in the automatic DevPad Projects folder.');
    }catch(e){if(show)alert('Projects folder save failed: '+e.message);}
  }
  async function choose(){
    if(!window.showDirectoryPicker){alert('This browser cannot choose a real folder. DevPad still saves automatically in its private DevPad Projects folder. Use Export ZIP to copy projects to Files/iCloud.');return;}
    try{realFolder=await showDirectoryPicker({mode:'readwrite'});await sync(true);}catch(e){}
  }
  window.syncDevPadProjects=()=>sync(true);
  window.chooseDevPadProjectsFolder=choose;
  setInterval(()=>sync(false),3000);setTimeout(()=>sync(false),1000);
})();
