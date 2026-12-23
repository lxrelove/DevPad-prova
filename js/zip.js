/* v1.2.1 beta: adatta i dialoghi workspace alla firma esistente e segna salvato. */
(() => {
  const origDialog = showDialog;
  showDialog = opts => origDialog({
    title: opts.title,
    message: [opts.message, opts.label, opts.hint].filter(Boolean).join(' — '),
    input: opts.input !== undefined ? opts.input : (opts.value !== undefined ? opts.value : ''),
    ok: opts.ok || opts.okText || 'OK',
    cancel: opts.cancel
  });
  window.starterFor = path => {
    if (path.endsWith('.html')) return '<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><title>Pagina</title></head>\n<body>\n<h1>Pagina</h1>\n</body>\n</html>\n';
    if (path.endsWith('.css')) return 'body { font-family: system-ui, sans-serif; }\n';
    if (path.endsWith('.js')) return "console.log('Hello from DevPad');\n";
    if (path.endsWith('.py')) return "print('Hello from DevPad!')\n";
    if (path.endsWith('.md')) return '# Titolo\n';
    return '';
  };
  const prevAutosave = autosave;
  autosave = function () {
    prevAutosave();
    savedSnapshot = Object.fromEntries(files.map(f => [f.name, f.content]));
    renderChrome();
  };
  const out = document.getElementById('output');
  if (out) out.textContent = out.textContent.replace(/v0\.[34] alpha/g, 'v1.2.1 beta');
  savedSnapshot = Object.fromEntries(files.map(f => [f.name, f.content]));
  renderChrome();
})();
