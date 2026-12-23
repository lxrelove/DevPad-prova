(() => {
  const KEY='devpad.workspace.v2',FLAG='devpad.emptyStart.v1';
  const content=`# Welcome to DevPad 👋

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
`;
  try{
    if(localStorage.getItem(FLAG))return;
    let d=JSON.parse(localStorage.getItem(KEY)||'null');
    if(!d||!Array.isArray(d.projects)||!d.projects.length){
      /* Prima apertura: nessun file aperto, Welcome resta come esempio in Explorer. */
      d={app:'DevPad',version:2,kind:'workspace',activeProjectId:'welcome-project',projects:[{id:'welcome-project',name:'My project',files:[{id:'welcome-file',path:'Welcome.md',name:'Welcome.md',content}],folders:[],open:[],activeFileId:null}]};
      localStorage.setItem(KEY,JSON.stringify(d));
    }else{
      /* Sessione esistente intatta, salvo il default mai toccato (solo Welcome aperto). */
      const p=d.projects.find(x=>x.id===d.activeProjectId)||d.projects[0];
      if(p&&Array.isArray(p.files)&&p.files.length===1&&(p.files[0].path||p.files[0].name)==='Welcome.md'){
        p.open=[];p.activeFileId=null;
        localStorage.setItem(KEY,JSON.stringify(d));
      }
    }
    localStorage.setItem(FLAG,'1');
    localStorage.setItem('devpad.welcome.v1','1');
  }catch(e){}
})();
