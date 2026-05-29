import ComponentPreview from './ComponentPreview.jsx';

export default function DesignCompareView({ imageUrl, imageAlt, componentCode }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Compare side by side — your uploaded design on the left, the generated website on
        the right (desktop width). They won&apos;t match perfectly, but layout and sections
        should look similar.
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Your design
          </h2>
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={imageAlt}
              className="w-full rounded-lg border border-slate-200 object-contain"
            />
          ) : (
            <p className="text-slate-500">No image</p>
          )}
        </section>
        <section className="card">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Generated website
          </h2>
          <ComponentPreview code={componentCode} />
        </section>
      </div>
    </div>
  );
}
