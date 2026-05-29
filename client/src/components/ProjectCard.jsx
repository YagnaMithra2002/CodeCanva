import { useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import { formatDate } from '../utils/formatDate.js';
import Button from './Button.jsx';

export default function ProjectCard({ project, onDelete }) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Delete "${project.name}"? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await onDelete(project.id);
    } catch {
      setDeleting(false);
    }
  };

  return (
    <article className="card flex flex-col overflow-hidden p-0">
      <div className="aspect-video w-full overflow-hidden bg-slate-100">
        {project.image_url ? (
          <img
            src={project.image_url}
            alt={project.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">No preview</div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-900 line-clamp-1">{project.name}</h3>
          <StatusBadge status={project.status} />
        </div>
        <p className="mb-4 text-sm text-slate-500">Created {formatDate(project.created_at)}</p>
        <div className="mt-auto flex gap-2">
          <Link to={`/projects/${project.id}`} className="flex-1">
            <Button className="w-full">Open Project</Button>
          </Link>
          <Button
            type="button"
            variant="secondary"
            onClick={handleDelete}
            disabled={deleting}
            className="!px-3 text-red-600 hover:!bg-red-50 hover:!text-red-700"
            aria-label={`Delete ${project.name}`}
          >
            {deleting ? '…' : 'Delete'}
          </Button>
        </div>
      </div>
    </article>
  );
}
