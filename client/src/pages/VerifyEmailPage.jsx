import { Link } from 'react-router-dom';

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="card max-w-md text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-2xl">
          ✉️
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Verify your email</h1>
        <p className="mt-3 text-slate-600">
          Please check your inbox and click the verification link we sent you. Once verified,
          you can sign in to CodeCanva.
        </p>
        <Link to="/auth" className="btn-primary mt-6 inline-block">
          Go to sign in
        </Link>
      </div>
    </div>
  );
}
