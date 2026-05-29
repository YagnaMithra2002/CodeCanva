import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext.jsx';
import Button from './Button.jsx';

export default function Navbar({ variant = 'light' }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const isDark = variant === 'dark';

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header
      className={`border-b ${isDark ? 'border-white/10 bg-slate-900' : 'border-slate-200 bg-white'}`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link
          to="/"
          className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}
        >
          Code<span className="text-brand-500">Canva</span>
        </Link>

        <nav className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className={`text-sm font-medium ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Dashboard
              </Link>
              <Button variant="secondary" onClick={handleSignOut} className="!py-2">
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link to="/auth" className="btn-secondary !py-2">
                Sign in
              </Link>
              <Link to="/auth?mode=signup" className="btn-primary !py-2">
                Create account
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
