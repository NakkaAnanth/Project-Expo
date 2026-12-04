import { NavLink, Link } from 'react-router-dom';
import {
  FiAward,
  FiBarChart2,
  FiCalendar,
  FiCheckSquare,
  FiClipboard,
  FiFolder,
  FiGrid,
  FiHome,
  FiLayers,
  FiPlusCircle,
  FiUser,
  FiUserCheck,
  FiUsers,
  FiX,
} from 'react-icons/fi';
import useAuth from '../hooks/useAuth';

const MENU_BY_ROLE = {
  student: [
    { to: '/student/dashboard', label: 'Dashboard', icon: FiHome },
    { to: '/student/projects', label: 'My Projects', icon: FiFolder },
    { to: '/student/projects/create', label: 'Submit Project', icon: FiPlusCircle },
    { to: '/student/profile', label: 'Profile & Teams', icon: FiUser },
  ],
  mentor: [
    { to: '/mentor/dashboard', label: 'Dashboard', icon: FiHome },
    { to: '/mentor/assigned-projects', label: 'Assigned Projects', icon: FiFolder },
    { to: '/mentor/reviews', label: 'Project Reviews', icon: FiClipboard },
    { to: '/mentor/evaluations', label: 'Evaluations', icon: FiCheckSquare },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: FiHome },
    { to: '/admin/users', label: 'Users & Roles', icon: FiUsers },
    { to: '/admin/projects', label: 'All Projects', icon: FiFolder },
    { to: '/admin/mentors', label: 'Mentors & Assign', icon: FiUserCheck },
    { to: '/admin/categories', label: 'Categories', icon: FiLayers },
    { to: '/admin/schedules', label: 'Expo Schedules', icon: FiCalendar },
    { to: '/admin/reports', label: 'Reports & Scores', icon: FiBarChart2 },
  ],
};

export default function Sidebar({ mobileOpen, onClose }) {
  const { role, user } = useAuth();
  const items = MENU_BY_ROLE[role] || [];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
      isActive
        ? 'bg-brand-600 text-white shadow-sm'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
        <Link to="/" className="flex items-center gap-2.5" onClick={onClose}>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 text-white">
            <FiAward className="h-4 w-4" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-white">InnoExpo</p>
            <p className="text-[11px] capitalize text-slate-400">{role} Portal</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <FiX className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={linkClass}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <div className="pt-4">
          <p className="px-3.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Public Portal
          </p>
          <NavLink to="/projects" onClick={onClose} className={linkClass}>
            <FiGrid className="h-4 w-4 flex-shrink-0" />
            <span>Expo Showcase</span>
          </NavLink>
        </div>
      </nav>

      <div className="border-t border-slate-800 p-4">
        <div className="rounded-xl bg-slate-800/80 p-3">
          <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
          <p className="truncate text-xs text-slate-400">{user?.email}</p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 flex-shrink-0 lg:block">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
