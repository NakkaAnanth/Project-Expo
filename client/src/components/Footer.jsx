import { Link } from 'react-router-dom';
import { FiAward, FiMail, FiMapPin } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <FiAward className="h-5 w-5" />
              </div>
              <span className="font-display text-lg font-bold text-white">InnoExpo</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              University Project Expo Management System enabling student teams, faculty
              mentors, and administrators to coordinate submissions, technical reviews,
              evaluations, and public showcases seamlessly.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-white">
                  About the Expo
                </Link>
              </li>
              <li>
                <Link to="/projects" className="transition hover:text-white">
                  Published Showcase
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-white">
                  Student & Mentor Registration
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Expo Desk
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <FiMapPin className="h-4 w-4 text-accent-400" />
                Innovation & Engineering Pavilion
              </li>
              <li className="flex items-center gap-2">
                <FiMail className="h-4 w-4 text-accent-400" />
                expo-support@university.edu
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} InnoExpo University Project Showcase. All rights reserved.</p>
          <p>Built with MongoDB Atlas, Express.js, React.js & Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}
