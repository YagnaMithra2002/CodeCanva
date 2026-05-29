import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { checkApiHealth } from '../api/health.js';
import Button from './Button.jsx';

const STEPS = [
  {
    id: 'upload',
    title: 'Upload a design',
    hint: 'JPG or PNG, one image per project',
    link: '/projects/new',
    linkLabel: 'New project',
  },
  {
    id: 'generate',
    title: 'Wait for Completed',
    hint: 'Usually 30 seconds to 2 minutes',
    linkFromProject: true,
    linkLabel: 'Open project',
  },
  {
    id: 'export',
    title: 'Compare design vs live preview',
    hint: 'Open a completed project — your image on the left, website on the right',
    linkFromProject: true,
    linkLabel: 'Compare design',
  },
];

export default function QuickTestPanel({ projects }) {
  const [apiOk, setApiOk] = useState(null);
  const [hidden, setHidden] = useState(
    () => localStorage.getItem('codecanva_hide_test_guide') === '1'
  );

  const completed = projects.find((p) => p.status === 'completed');
  const latest = projects[0];
  const projectLink = completed
    ? `/projects/${completed.id}`
    : latest
      ? `/projects/${latest.id}`
      : '/projects/new';

  const stepDone = {
    upload: projects.length > 0,
    generate: Boolean(completed),
    export: Boolean(completed),
  };

  useEffect(() => {
    checkApiHealth().then(setApiOk);
  }, []);

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => {
          localStorage.removeItem('codecanva_hide_test_guide');
          setHidden(false);
        }}
        className="mb-6 text-sm font-medium text-brand-600 hover:text-brand-700"
      >
        Show quick test guide
      </button>
    );
  }

  return (
    <div className="card mb-8 border-brand-200 bg-gradient-to-br from-brand-50 to-white">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Quick test (3 steps)</h2>
          <p className="mt-1 text-sm text-slate-600">
            Follow these in order — the app checks off what you&apos;ve already done.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            localStorage.setItem('codecanva_hide_test_guide', '1');
            setHidden(true);
          }}
          className="text-sm text-slate-400 hover:text-slate-600"
          aria-label="Hide guide"
        >
          Hide
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2 text-sm">
        <span
          className={`inline-block h-2.5 w-2.5 rounded-full ${
            apiOk === null ? 'bg-slate-300' : apiOk ? 'bg-emerald-500' : 'bg-red-500'
          }`}
        />
        <span className="text-slate-600">
          Backend:{' '}
          {apiOk === null ? 'Checking…' : apiOk ? 'Connected' : 'Not running — start server on port 3001'}
        </span>
      </div>

      <ol className="mt-5 space-y-4">
        {STEPS.map((step, index) => {
          const done = stepDone[step.id];
          const href = step.link || projectLink;
          const showLink = step.id === 'upload' || projects.length > 0;

          return (
            <li key={step.id} className="flex gap-3">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  done ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {done ? '✓' : index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className={`font-medium ${done ? 'text-emerald-800' : 'text-slate-900'}`}>
                  {step.title}
                  {done && <span className="ml-2 text-xs font-normal text-emerald-600">Done</span>}
                </p>
                <p className="text-sm text-slate-500">{step.hint}</p>
                {showLink && !done && (
                  <Link to={href} className="mt-2 inline-block">
                    <Button className="!py-1.5 !text-xs">{step.linkLabel} →</Button>
                  </Link>
                )}
                {step.id === 'export' && done && (
                  <Link to={projectLink} className="mt-2 inline-block">
                    <Button className="!py-1.5 !text-xs">Compare design →</Button>
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {completed && (
        <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          All set — open <strong>{completed.name}</strong> and use <strong>Compare design</strong> to
          check the result.
        </p>
      )}
    </div>
  );
}
