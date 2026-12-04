import { Link } from 'react-router-dom';
import { FiAward, FiCheckCircle, FiShield, FiUsers } from 'react-icons/fi';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { EVALUATION_CRITERIA } from '../../utils/constants';

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-brand-700 to-slate-900 p-8 text-white shadow-lg sm:p-12">
          <span className="text-xs font-bold uppercase tracking-widest text-accent-400">
            About InnoExpo
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Academic Project Exhibition & Evaluation Platform
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-indigo-100 sm:text-base">
            InnoExpo streamlines the entire university project exhibition lifecycle—connecting
            student innovators, faculty mentors, and event administrators on one unified
            MERN platform backed by MongoDB Atlas.
          </p>
        </div>

        <section className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="card-surface p-6">
            <FiUsers className="h-7 w-7 text-brand-600" />
            <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
              For Student Teams
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Build collaborative teams, upload technical proposals and deliverables, address
              mentor revision feedback, and view final scores and booth schedules.
            </p>
          </div>
          <div className="card-surface p-6">
            <FiCheckCircle className="h-7 w-7 text-emerald-600" />
            <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
              For Faculty Mentors
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Review assigned projects exclusively, download student deliverables, guide
              revisions, approve submissions, and grade against standardized rubrics.
            </p>
          </div>
          <div className="card-surface p-6">
            <FiShield className="h-7 w-7 text-amber-600" />
            <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
              For Administrators
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Manage users and roles, assign mentors, create expo categories, schedule
              exhibition booths, and publish evaluated projects to the public gallery.
            </p>
          </div>
        </section>

        <section className="card-surface mt-12 p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <FiAward className="h-6 w-6 text-brand-600" />
            <h2 className="font-display text-2xl font-bold text-slate-900">
              100-Mark Evaluation Rubric
            </h2>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Every approved project is scored across five weighted dimensions before final
            exhibition publication.
          </p>

          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Evaluation Criteria</th>
                  <th className="px-4 py-3">Assessment Focus</th>
                  <th className="px-4 py-3 text-right">Max Marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {EVALUATION_CRITERIA.map((item) => (
                  <tr key={item.key}>
                    <td className="px-4 py-3 font-semibold text-slate-900">{item.label}</td>
                    <td className="px-4 py-3 text-slate-600">{item.description}</td>
                    <td className="px-4 py-3 text-right font-bold text-brand-700">
                      {item.max}
                    </td>
                  </tr>
                ))}
                <tr className="bg-brand-50/50 font-bold text-slate-900">
                  <td className="px-4 py-3" colSpan={2}>
                    Total Score
                  </td>
                  <td className="px-4 py-3 text-right text-brand-700">100</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/projects" className="btn-primary">
              Explore Published Projects
            </Link>
            <Link to="/register" className="btn-secondary">
              Join the Expo
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
