const styles = {
  uploaded: 'bg-slate-100 text-slate-700',
  generating: 'bg-amber-100 text-amber-800',
  completed: 'bg-emerald-100 text-emerald-800',
  failed: 'bg-red-100 text-red-800',
};

const labels = {
  uploaded: 'Uploaded',
  generating: 'Generating',
  completed: 'Completed',
  failed: 'Failed',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${styles[status] || styles.uploaded}`}
    >
      {labels[status] || status}
    </span>
  );
}
