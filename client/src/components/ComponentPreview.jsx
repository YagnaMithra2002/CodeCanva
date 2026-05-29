import { useEffect, useMemo, useState } from 'react';
import { buildPreviewHtml, preparePreviewCode } from '../utils/preparePreviewCode.js';

export default function ComponentPreview({ code }) {
  const [iframeSrc, setIframeSrc] = useState('');
  const prepared = useMemo(() => preparePreviewCode(code), [code]);

  const html = useMemo(() => {
    if (prepared.error) return null;
    return buildPreviewHtml(prepared.code, prepared.componentName);
  }, [prepared]);

  useEffect(() => {
    if (!html) {
      setIframeSrc('');
      return undefined;
    }

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    setIframeSrc(url);

    return () => URL.revokeObjectURL(url);
  }, [html]);

  if (prepared.error) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-lg border border-amber-200 bg-amber-50 p-6 text-center">
        <p className="text-sm text-amber-800">{prepared.error}</p>
      </div>
    );
  }

  if (!iframeSrc) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
        <p className="text-sm text-slate-500">Loading preview…</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-100">
      <p className="border-b border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
        Desktop preview (1280px wide) — scroll sideways on small screens
      </p>
      <iframe
        title="Live website preview"
        src={iframeSrc}
        className="h-[560px] w-[1280px] max-w-none bg-white"
        sandbox="allow-scripts allow-same-origin"
      />
    </div>
  );
}
