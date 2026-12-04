import { useState } from 'react';
import { FiEye, FiEyeOff, FiLock, FiMail } from 'react-icons/fi';
import { validateLoginForm } from '../utils/validators';
import ErrorMessage from './ErrorMessage';

export default function LoginForm({ onSubmit, loading = false, serverError = '' }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateLoginForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <ErrorMessage message={serverError} />

      <div>
        <label htmlFor="login-email" className="input-label">
          Email Address
        </label>
        <div className="relative">
          <FiMail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            id="login-email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@university.edu"
            className="input-field pl-10"
            autoComplete="email"
          />
        </div>
        {errors.email && (
          <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>
        )}
      </div>

      <div>
        <label htmlFor="login-password" className="input-label">
          Password
        </label>
        <div className="relative">
          <FiLock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className="input-field pl-10 pr-10"
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
            aria-label="Toggle password visibility"
          >
            {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1 text-xs font-medium text-rose-600">{errors.password}</p>
        )}
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
        {loading ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  );
}
