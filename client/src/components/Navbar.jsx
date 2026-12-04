import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiAward, FiLogOut, FiMenu, FiUser, FiX } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';

const DASHBOARD_LINKS = {
  student: '/student/dashboard',
  mentor: '/mentor/dashboard',
  admin: '/admin/dashboard',
};

export default function Navbar() {
  const { user, role, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-brand-50 text-brand-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-accent-500 text-white shadow-sm">
            <FiAward className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              InnoExpo
            </span>
            <span className="hidden text-xs text-slate-500 sm:block">
              University Project Expo
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navClass}>
            About
          </NavLink>
          <NavLink to="/projects" className={navClass}>
            Showcase
          </NavLink>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to={DASHBOARD_LINKS[role] || '/'}
                className="btn-secondary py-2 text-xs sm:text-sm"
              >
                <FiUser className="h-4 w-4 text-brand-600" />
                <span>{user?.name?.split(' ')[0]}</span>
                <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold capitalize text-brand-700">
                  {role}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
              >
                <FiLogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary py-2">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary py-2">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden animate-fade-in">
          <div className="flex flex-col gap-1.5">
            <NavLink
              to="/"
              end
              className={navClass}
              onClick={() => setMobileOpen(false)}
            >
              Home
            </NavLink>
            <NavLink
              to="/about"
              className={navClass}
              onClick={() => setMobileOpen(false)}
            >
              About Expo
            </NavLink>
            <NavLink
              to="/projects"
              className={navClass}
              onClick={() => setMobileOpen(false)}
            >
              Published Showcase
            </NavLink>
            <hr className="my-2 border-slate-100" />
            {isAuthenticated ? (
              <>
                <Link
                  to={DASHBOARD_LINKS[role] || '/'}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary justify-center"
                >
                  Go to {role} Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-secondary justify-center text-rose-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary justify-center"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary justify-center"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
