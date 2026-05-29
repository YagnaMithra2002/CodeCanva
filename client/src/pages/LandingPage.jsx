import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import Button from '../components/Button.jsx';

const steps = [
  {
    title: 'Upload your design',
    description: 'Drop a JPG or PNG of your website or UI mockup.',
  },
  {
    title: 'AI generates code',
    description: 'Kimi K2.5 analyzes the image and builds a React + Tailwind component.',
  },
  {
    title: 'Copy or download',
    description: 'Preview your design, copy the code, or grab a ZIP with Component.jsx, App.jsx, and README.',
  },
];

export default function LandingPage() {
  return (
    <Layout>
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-900 to-slate-900 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.03%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50" />
        <div className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
          <div className="max-w-2xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-brand-300">
              Design → React code
            </p>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Turn UI images into{' '}
              <span className="text-brand-300">React + Tailwind</span> components
            </h1>
            <p className="mt-6 text-lg text-slate-300">
              CodeCanva uploads your website design screenshot and uses Kimi K2.5 to generate
              clean, reusable frontend code — ready to copy or download as a project ZIP.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/auth">
                <Button className="!bg-white !text-brand-700 hover:!bg-slate-100">
                  Sign in
                </Button>
              </Link>
              <Link to="/auth?mode=signup">
                <Button variant="secondary" className="!border-white/30 !text-white hover:!bg-white/10">
                  Create account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold text-slate-900">How it works</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-slate-600">
            Three simple steps from mockup to production-ready component code.
          </p>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((step, i) => (
              <div key={step.title} className="card text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">
                  {i + 1}
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="border-t border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">About CodeCanva</h2>
              <p className="mt-4 text-slate-600 leading-relaxed">
                CodeCanva is a portfolio-grade full-stack app built for designers and developers
                who want to move fast from visual specs to frontend code. Upload a single UI image
                per project, let multimodal AI interpret the layout, and get a Tailwind-styled React
                component you can drop into any Vite or CRA project.
              </p>
              <p className="mt-4 text-slate-600 leading-relaxed">
                No prompt engineering, no deployment pipeline — just upload, generate, and export.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8">
              <div className="space-y-4 font-mono text-sm">
                <div className="rounded-lg bg-white p-4 shadow-sm border border-slate-200">
                  <span className="text-slate-400">// Your design image</span>
                  <p className="text-brand-600">hero-mockup.png</p>
                </div>
                <div className="text-center text-slate-400">↓ Kimi K2.5</div>
                <div className="rounded-lg bg-slate-900 p-4 text-emerald-400 shadow-sm">
                  <p>export default function Hero() {'{'}</p>
                  <p className="pl-4">return (</p>
                  <p className="pl-8">&lt;section className=&quot;...&quot;&gt;</p>
                  <p className="pl-4">);</p>
                  <p>{'}'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-brand-600 py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to build from your designs?</h2>
          <p className="mt-3 text-brand-100">Create a free account and upload your first project.</p>
          <Link to="/auth?mode=signup" className="mt-8 inline-block">
            <Button className="!bg-white !text-brand-700 hover:!bg-slate-100">
              Get started
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}
