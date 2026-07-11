import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Button from '../components/Button.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { fetchProject, deleteProject } from '../api/projects.js';
import {
  fetchGenerationStatus,
  downloadProjectZip,
  triggerGeneration,
} from '../api/generate.js';
import { copyToClipboard } from '../utils/copyToClipboard.js';
import ExportTestPanel from '../components/ExportTestPanel.jsx';
import DesignCompareView from '../components/DesignCompareView.jsx';

const POLL_INTERVAL = 3000;
const TERMINAL = ['completed', 'failed'];

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [componentCode, setComponentCode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [activeView, setActiveView] = useState('compare');
  const [pollTick, setPollTick] = useState(0);

  const loadProject = useCallback(async () => {
    try {
      const data = await fetchProject(id);
      setProject(data.project);
      if (data.generation?.component_code) {
        setComponentCode(data.generation.component_code);
      }
      return data.project.status;
    } catch (err) {
      setError(err.message);
      return null;
    }
  }, [id]);

  const pollStatus = useCallback(async () => {
    try {
      const data = await fetchGenerationStatus(id);
      setProject((p) => (p ? { ...p, status: data.status } : p));
      if (data.componentCode) {
        setComponentCode(data.componentCode);
      }
      setError('');
      return data.status;
    } catch (err) {
      setError(err.message || 'Failed to check generation status');
      return 'error';
    }
  }, [id]);

  useEffect(() => {
    let intervalId;
    let cancelled = false;

    const init = async () => {
      setLoading(true);
      const status = await loadProject();
      if (cancelled) return;
      setLoading(false);

      if (status && !TERMINAL.includes(status)) {
        intervalId = setInterval(async () => {
          const newStatus = await pollStatus();
          if (newStatus === 'error') {
            clearInterval(intervalId);
            return;
          }
          if (newStatus && TERMINAL.includes(newStatus)) {
            clearInterval(intervalId);
            await loadProject();
          }
        }, POLL_INTERVAL);
      }
    };

    init();

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
    };
  }, [id, loadProject, pollStatus, pollTick]);

  const handleCopy = async () => {
    if (!componentCode) return;
    const ok = await copyToClipboard(componentCode);
    if (!ok) {
      setError('Could not copy to clipboard');
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    if (!project) return;
    const confirmed = window.confirm(
      `Delete "${project.name}"? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeleting(true);
    setError('');
    try {
      await deleteProject(id);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadProjectZip(id, `${project?.name || 'project'}-codecanva.zip`);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading(false);
    }
  };

  const handleRetry = async () => {
    setRetrying(true);
    setError('');
    try {
      await triggerGeneration(id);
      setProject((p) => (p ? { ...p, status: 'generating' } : p));
      setPollTick((t) => t + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setRetrying(false);
    }
  };

  if (loading) {
    return (
      <Layout showFooter={false}>
        <div className="flex justify-center py-24">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  if (error && !project) {
    return (
      <Layout showFooter={false}>
        <div className="mx-auto max-w-4xl px-4 py-10">
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>
          <Link to="/dashboard" className="mt-4 inline-block text-brand-600">
            ← Back to dashboard
          </Link>
        </div>
      </Layout>
    );
  }

  const isGenerating = project?.status === 'uploaded' || project?.status === 'generating';
  const isFailed = project?.status === 'failed';
  const isCompleted = project?.status === 'completed';

  return (
    <Layout showFooter={false}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link to="/dashboard" className="text-sm font-medium text-brand-600 hover:text-brand-700">
          ← Dashboard
        </Link>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{project?.name}</h1>
            <StatusBadge status={project?.status} />
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={handleDelete}
            disabled={deleting}
            className="text-red-600 hover:!bg-red-50"
          >
            {deleting ? 'Deleting…' : 'Delete project'}
          </Button>
        </div>

        {isCompleted && (
          <ExportTestPanel
            copied={copied}
            downloading={downloading}
            onCopy={handleCopy}
            onDownload={handleDownload}
          />
        )}

        {isCompleted && componentCode && (
          <div className="mt-6 flex gap-2 border-b border-slate-200 pb-2">
            <button
              type="button"
              onClick={() => setActiveView('compare')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                activeView === 'compare'
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Compare design
            </button>
            <button
              type="button"
              onClick={() => setActiveView('code')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                activeView === 'code'
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              View code
            </button>
          </div>
        )}

        {isCompleted && activeView === 'compare' && componentCode && (
          <div className="mt-6">
            <DesignCompareView
              imageUrl={project?.image_url}
              imageAlt={project?.name}
              componentCode={componentCode}
            />
          </div>
        )}

        {(!isCompleted || activeView === 'code') && (
        <div className={`grid gap-8 ${isCompleted ? 'mt-6' : 'mt-8'} ${!isCompleted ? 'lg:grid-cols-2' : ''}`}>
          {!isCompleted && (
          <section className="card">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Design preview</h2>
            {project?.image_url ? (
              <img
                src={project.image_url}
                alt={project.name}
                className="w-full rounded-lg border border-slate-200 object-contain"
              />
            ) : (
              <p className="text-slate-500">No image available</p>
            )}
          </section>
          )}

          <section className="card flex flex-col">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Generated code</h2>
              {isCompleted && (
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={handleCopy}>
                    {copied ? 'Copied!' : 'Copy code'}
                  </Button>
                  <Button onClick={handleDownload} disabled={downloading}>
                    {downloading ? 'Preparing…' : 'Download ZIP'}
                  </Button>
                </div>
              )}
            </div>

            {isGenerating && (
              <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
                <LoadingSpinner size="lg" />
                <p className="mt-4 font-medium text-slate-700">Generating your component…</p>
                <p className="mt-1 text-sm text-slate-500">
                  Kimi is analyzing your design. This may take a minute.
                </p>
              </div>
            )}

            {isFailed && (
              <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50 py-16 text-center">
                <p className="font-medium text-red-800">Generation failed</p>
                <p className="mt-2 max-w-sm text-sm text-red-600">
                  Something went wrong while generating code. You can retry with the same image,
                  or create a new project.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button onClick={handleRetry} disabled={retrying}>
                    {retrying ? 'Retrying…' : 'Retry generation'}
                  </Button>
                  <Button to="/projects/new" variant="secondary">
                    New project
                  </Button>
                </div>
              </div>
            )}

            {isCompleted && componentCode && (
              <pre className="max-h-[32rem] flex-1 overflow-auto rounded-lg bg-slate-900 p-4 text-xs text-emerald-400">
                <code>{componentCode}</code>
              </pre>
            )}

            {isCompleted && !componentCode && (
              <p className="text-slate-500">No code available yet.</p>
            )}
          </section>
        </div>
        )}

        {error && (
          <p className="mt-4 text-sm text-red-600">{error}</p>
        )}
      </div>
    </Layout>
  );
}
