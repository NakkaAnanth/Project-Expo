import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiAward } from 'react-icons/fi';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import LoginForm from '../../components/LoginForm';
import useAuth from '../../hooks/useAuth';
import { showToast } from '../../utils/alerts';

const ROLE_HOME = {
  student: '/student/dashboard',
  mentor: '/mentor/dashboard',
  admin: '/admin/dashboard',
};

export default function LoginPage() {
  const { login, isAuthenticated, role } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated && role) {
      navigate(ROLE_HOME[role] || '/', { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  const handleLogin = async (credentials) => {
    setLoading(true);
    setError('');
    try {
      const user = await login(credentials);
      showToast(`Welcome back, ${user.name}!`);
      const redirectTo = location.state?.from?.pathname || ROLE_HOME[user.role] || '/';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { label: 'Student', email: 'student1@expo.edu' },
    { label: 'Mentor', email: 'mentor1@expo.edu' },
    { label: 'Admin', email: 'admin@expo.edu' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md animate-fade-in-up">
          <div className="card-surface p-8 shadow-lg">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-md">
                <FiAward className="h-6 w-6" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900">
                Sign In to InnoExpo
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Access your Student, Mentor, or Admin portal
              </p>
            </div>

            <div className="mt-6">
              <LoginForm onSubmit={handleLogin} loading={loading} serverError={error} />
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Quick Seeded Demo Sign-In (Password: Password123!)
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {demoAccounts.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      handleLogin({ email: acc.email, password: 'Password123!' })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-700 disabled:opacity-50"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-slate-600">
              New to the Expo?{' '}
              <Link
                to="/register"
                className="font-semibold text-brand-600 hover:text-brand-700"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
