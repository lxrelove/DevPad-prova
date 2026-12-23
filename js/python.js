/* DevPad v0.9: real Python via Pyodide, loaded only when needed. */
(() => {
  let pyodidePromise = null;
  const loadPyodideOnce = () => {
    if (!pyodidePromise) {
      pyodidePromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
        script.onload = async () => {
          try { resolve(await loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' })); }
          catch (e) { reject(e); }
        };
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }
    return pyodidePromise;
  };
  const originalRun = window.run;
  window.run = async function () {
    const file = typeof active === 'function' ? active() : null;
    const code = file ? file.content : '';
    const isJes = /makePicture|pickAFile|getPixels|show\s*\(/.test(code);
    if (!file || !(file.name.endsWith('.py') || file.name.endsWith('.txt')) || isJes || !originalRun) return originalRun && originalRun();
    const out = document.getElementById('output');
    out.textContent = 'Loading real Python… first run can take a few seconds.';
    try {
      const pyodide = await loadPyodideOnce();
      let text = '';
      pyodide.setStdout({ batched: s => { text += s + '\n'; } });
      pyodide.setStderr({ batched: s => { text += s + '\n'; } });
      await pyodide.runPythonAsync(code);
      out.textContent = text || 'Python finished with no output.';
    } catch (e) {
      out.textContent = 'Python error:\n' + String(e && e.message || e) + '\nCheck the line shown above, fix it, then press Run again.';
    }
  };
  const runBtn = document.getElementById('runBtn');
  if (runBtn) runBtn.onclick = () => window.run();
})();
