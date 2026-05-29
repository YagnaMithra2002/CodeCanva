import Button from './Button.jsx';

export default function ExportTestPanel({
  copied,
  downloading,
  onCopy,
  onDownload,
}) {
  return (
    <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
      <p className="font-semibold text-emerald-900">Generation complete — compare your design</p>
      <p className="mt-1 text-sm text-emerald-800">
        Use the <strong>Compare design</strong> tab to see your upload next to the live website.
        Download ZIP only if you want the files.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={onCopy} className="!bg-white">
          {copied ? '✓ Copied to clipboard' : '1. Copy code'}
        </Button>
        <Button onClick={onDownload} disabled={downloading}>
          {downloading ? 'Preparing ZIP…' : '2. Download ZIP'}
        </Button>
      </div>
      <p className="mt-3 text-xs text-emerald-700">
        After download: unzip the file and open Component.jsx to verify the code.
      </p>
    </div>
  );
}
