(() => {
  const KEY='devpad.workspace.v2',FLAG='devpad.welcome.v1';
  const content=`# Welcome to DevPad 👋

DevPad is a free, open-source, VS Code-style editor built for iPad and every kind of tablet. It also works on desktop and the web; phone support is improving.

## Start here
- Press Ctrl/Cmd+K to open the Command Palette
- Open Explorer to see projects and files
- Run Python and JES image examples
- Build websites with HTML, CSS and JavaScript
- Preview your site instantly
- Projects save automatically in DevPad Projects

## Shortcuts
- Ctrl/Cmd+S — Save
- Ctrl/Cmd+F — Find
- Ctrl/Cmd+B — Explorer
- Ctrl/Cmd+K — Command Palette and global search

Your other files are still in Explorer. This is the only tab open by default.
`;
  try{
    if(localStorage.getItem(FLAG))return;
    let d=JSON.parse(localStorage.getItem(KEY)||'null');
    if(!d||!Array.isArray(d.projects)||!d.projects.length){
      d={app:'DevPad',version:2,kind:'workspace',activeProjectId:'welcome-project',projects:[{id:'welcome-project',name:'My project',files:[{id:'welcome-file',path:'Welcome.md',name:'Welcome.md',content}],folders:[],open:['welcome-file'],activeFileId:'welcome-file'}]};
    }else{
      const p=d.projects.find(x=>x.id===d.activeProjectId)||d.projects[0];
      let w=p.files.find(f=>(f.path||f.name)==='Welcome.md');
      if(!w){w={id:'welcome-file',path:'Welcome.md',name:'Welcome.md',content};p.files.unshift(w);}
      p.open=[w.id];p.activeFileId=w.id;d.activeProjectId=p.id;
    }
    localStorage.setItem(KEY,JSON.stringify(d));
    localStorage.setItem(FLAG,'1');
  }catch(e){}
})();
