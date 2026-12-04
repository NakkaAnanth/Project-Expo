import { useState } from 'react';
import { validateRegisterForm } from '../utils/validators';
import ErrorMessage from './ErrorMessage';

export default function RegisterForm({ onSubmit, loading = false, serverError = '' }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'student',
    password: '',
    confirmPassword: '',
    registrationNumber: '',
    department: '',
    semester: '1',
    specialization: '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateRegisterForm(form);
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
        <span className="input-label">Account Role</span>
        <div className="grid grid-cols-2 gap-2">
          {['student', 'mentor'].map((roleOption) => (
            <button
              key={roleOption}
              type="button"
              onClick={() =>
                setForm((prev) => ({ ...prev, role: roleOption }))
              }
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold capitalize transition ${
                form.role === roleOption
                  ? 'border-brand-600 bg-brand-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {roleOption}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="reg-name" className="input-label">
            Full Name
          </label>
          <input
            id="reg-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Alex Johnson"
            className="input-field"
          />
          {errors.name && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="reg-phone" className="input-label">
            Phone Number
          </label>
          <input
            id="reg-phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="+1 555 234 5678"
            className="input-field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="reg-email" className="input-label">
          University Email
        </label>
        <input
          id="reg-email"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="student@university.edu"
          className="input-field"
        />
        {errors.email && (
          <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>
        )}
      </div>

      {form.role === 'student' ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="reg-number" className="input-label">
              Reg. Number
            </label>
            <input
              id="reg-number"
              name="registrationNumber"
              value={form.registrationNumber}
              onChange={handleChange}
              placeholder="CS2026-042"
              className="input-field"
            />
            {errors.registrationNumber && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.registrationNumber}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="reg-dept" className="input-label">
              Department
            </label>
            <input
              id="reg-dept"
              name="department"
              value={form.department}
              onChange={handleChange}
              placeholder="Computer Science"
              className="input-field"
            />
            {errors.department && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.department}</p>
            )}
          </div>
          <div>
            <label htmlFor="reg-semester" className="input-label">
              Semester
            </label>
            <input
              id="reg-semester"
              type="number"
              min="1"
              max="12"
              name="semester"
              value={form.semester}
              onChange={handleChange}
              className="input-field"
            />
            {errors.semester && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.semester}</p>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="mentor-dept" className="input-label">
              Department
            </label>
            <input
              id="mentor-dept"
              name="department"
              value={form.department}
              onChange={handleChange}
              placeholder="Software Engineering"
              className="input-field"
            />
            {errors.department && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.department}</p>
            )}
          </div>
          <div>
            <label htmlFor="mentor-spec" className="input-label">
              Specialization
            </label>
            <input
              id="mentor-spec"
              name="specialization"
              value={form.specialization}
              onChange={handleChange}
              placeholder="AI, Distributed Systems"
              className="input-field"
            />
            {errors.specialization && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.specialization}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="reg-password" className="input-label">
            Password
          </label>
          <input
            id="reg-password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimum 6 characters"
            className="input-field"
          />
          {errors.password && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.password}</p>
          )}
        </div>
        <div>
          <label htmlFor="reg-confirm" className="input-label">
            Confirm Password
          </label>
          <input
            id="reg-confirm"
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter password"
            className="input-field"
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.confirmPassword}
            </p>
          )}
        </div>
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
        {loading ? 'Creating account...' : 'Create Account'}
      </button>
    </form>
  );
}
