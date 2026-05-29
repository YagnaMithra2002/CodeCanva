/**
 * Removes common TypeScript syntax so JSX runs in plain Babel/React previews.
 */
export function stripTypeScriptSyntax(code) {
  if (!code) return code;

  let c = code;

  // `} as React.CSSProperties`, `x as const`, etc.
  c = c.replace(/\s+as\s+(?:const|[A-Za-z_$][\w$.[\]|&,\s]*?)(?=[,;)\]}])/g, '');

  // Return types: `function Foo(): JSX.Element {`
  c = c.replace(/\)\s*:\s*[A-Za-z_$][\w$.[\]|&,\s]*?(?=\s*[{=>])/g, ')');

  // Parameter / variable types: `(id: string)` or `const x: number =`
  c = c.replace(/(\w)\s*:\s*[A-Za-z_$][\w$.[\]|&,\s]*?(?=[,)=[\]])/g, '$1');

  // Top-level interface / type blocks
  c = c.replace(/^\s*(?:export\s+)?interface\s+\w[\s\S]*?^\s*\}\s*$/gm, '');
  c = c.replace(/^\s*(?:export\s+)?type\s+\w[^=]*=\s*[\s\S]*?;\s*$/gm, '');

  return c;
}

export function preparePreviewCode(source) {
  if (!source?.trim()) {
    return { code: '', componentName: null, error: 'No component code to preview.' };
  }

  let code = stripTypeScriptSyntax(source.trim());
  code = code.replace(/^import\s+.*$/gm, '');

  let componentName = null;

  const fnExport = code.match(/export\s+default\s+function\s+(\w+)/);
  if (fnExport) {
    componentName = fnExport[1];
    code = code.replace(/export\s+default\s+function/, 'function');
  }

  const constExport = code.match(/export\s+default\s+(\w+)\s*;?\s*$/m);
  if (!componentName && constExport) {
    componentName = constExport[1];
    code = code.replace(/export\s+default\s+\w+\s*;?\s*$/, '');
  }

  if (!componentName && /export\s+default\s+/.test(code)) {
    code = code.replace(/export\s+default\s+/, 'const GeneratedComponent = ');
    componentName = 'GeneratedComponent';
  }

  if (!componentName) {
    const namedFn = code.match(/function\s+(\w+)\s*\(/);
    const namedConst = code.match(/const\s+(\w+)\s*=\s*(?:\(|function)/);
    componentName = namedFn?.[1] || namedConst?.[1] || 'GeneratedComponent';
  }

  code = code.trim();

  if (!code) {
    return { code: '', componentName: null, error: 'Could not parse component for preview.' };
  }

  return { code, componentName, error: null };
}

export function buildPreviewHtml(componentCode, componentName) {
  const fullSource = `${componentCode}\n; window.__CodeCanvaPreview = ${componentName};`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://cdn.tailwindcss.com"><\/script>
  <style>
    html, body { margin: 0; min-height: 100%; background: #fff; }
    #root { min-height: 100vh; }
    .preview-error { font-family: system-ui, sans-serif; padding: 16px; color: #b91c1c; font-size: 14px; white-space: pre-wrap; }
    .preview-loading { font-family: system-ui, sans-serif; padding: 16px; color: #64748b; font-size: 14px; }
  </style>
</head>
<body>
  <div id="root"><p class="preview-loading">Loading preview…</p></div>
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"><\/script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"><\/script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"><\/script>
  <script>
    (function () {
      var SOURCE = ${JSON.stringify(fullSource)};

      function showError(message) {
        document.getElementById('root').innerHTML =
          '<p class="preview-error"><strong>Preview error:</strong> ' + message + '</p>';
      }

      function boot() {
        if (!window.React || !window.ReactDOM || !window.Babel) {
          showError('Could not load React or Babel. Check your internet connection.');
          return;
        }

        try {
          var compiled = Babel.transform(SOURCE, {
            presets: ['react'],
            filename: 'preview.jsx',
          }).code;

          eval(compiled);

          var Comp = window.__CodeCanvaPreview;
          if (!Comp) {
            showError('Component was not found after compiling.');
            return;
          }

          ReactDOM.createRoot(document.getElementById('root')).render(
            React.createElement(Comp)
          );
        } catch (err) {
          showError(err.message || String(err));
        }
      }

      if (document.readyState === 'complete') {
        boot();
      } else {
        window.addEventListener('load', boot);
      }
    })();
  </script>
</body>
</html>`;
}
