import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import QuickTestPanel from '../components/QuickTestPanel.jsx';
import Button from '../components/Button.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { fetchProjects, deleteProject } from '../api/projects.js';

export default function DashboardPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProjects = () => {
    setLoading(true);
    fetchProjects()
      .then(setProjects)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleDelete = async (projectId) => {
    try {
      await deleteProject(projectId);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return (
    <Layout showFooter={false}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Your projects</h1>
            <p className="mt-1 text-slate-600">Manage design-to-code generations</p>
          </div>
          <Link to="/projects/new">
            <Button>+ New Project</Button>
          </Link>
        </div>

        {!loading && <QuickTestPanel projects={projects} />}

        {loading && (
          <div className="flex justify-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="card text-center py-16">
            <p className="text-slate-600">No projects yet. Upload your first UI design!</p>
            <Link to="/projects/new" className="mt-6 inline-block">
              <Button>Create your first project</Button>
            </Link>
          </div>
        )}

        {!loading && projects.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
