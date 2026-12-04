import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUserPlus } from 'react-icons/fi';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import RegisterForm from '../../components/RegisterForm';
import useAuth from '../../hooks/useAuth';
import { showSuccess } from '../../utils/alerts';

const ROLE_HOME = {
  student: '/student/dashboard',
  mentor: '/mentor/dashboard',
  admin: '/admin/dashboard',
};

export default function RegisterPage() {
  const { register, isAuthenticated, role } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && role) {
      navigate(ROLE_HOME[role] || '/', { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  const handleRegister = async (payload) => {
    setLoading(true);
    setError('');
    try {
      const user = await register(payload);
      await showSuccess('Registration Complete', `Welcome to InnoExpo, ${user.name}!`);
      navigate(ROLE_HOME[user.role] || '/', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-xl animate-fade-in-up">
          <div className="card-surface p-8 shadow-lg">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-md">
                <FiUserPlus className="h-6 w-6" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900">
                Register for Project Expo
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Create a Student or Mentor account to participate in the exhibition
              </p>
            </div>

            <div className="mt-6">
              <RegisterForm
                onSubmit={handleRegister}
                loading={loading}
                serverError={error}
              />
            </div>

            <p className="mt-6 text-center text-sm text-slate-600">
              Already registered?{' '}
              <Link
                to="/login"
                className="font-semibold text-brand-600 hover:text-brand-700"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
