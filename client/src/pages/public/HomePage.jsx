import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiCode,
  FiLayers,
  FiMail,
  FiMapPin,
  FiSend,
  FiStar,
  FiUsers,
} from 'react-icons/fi';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ProjectCard from '../../components/ProjectCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { categoryApi, projectApi, scheduleApi } from '../../services/api';
import { showSuccess, showError } from '../../utils/alerts';
import useAuth from '../../hooks/useAuth';

export default function HomePage() {
  const { isAuthenticated, role } = useAuth();
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [showcaseProjects, setShowcaseProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  const loadHomeData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [featuredRes, showcaseRes, categoryRes, scheduleRes] = await Promise.all([
        projectApi.listPublic({ featured: 'true', limit: 3 }),
        projectApi.listPublic({ limit: 6 }),
        categoryApi.list(),
        scheduleApi.list(),
      ]);
      setFeaturedProjects(featuredRes.projects || []);
      setShowcaseProjects(showcaseRes.projects || []);
      setCategories(categoryRes.categories || []);
      setSchedules(scheduleRes.schedules || []);
    } catch (err) {
      setError(err.message || 'Failed to load expo data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      showError('Incomplete Inquiry', 'Please fill out your name, email, and message.');
      return;
    }
    showSuccess(
      'Inquiry Received',
      'Thank you! The Expo organizing committee will reply to your email shortly.'
    );
    setContactForm({ name: '', email: '', message: '' });
  };

  const dashboardRoute =
    role === 'admin'
      ? '/admin/dashboard'
      : role === 'mentor'
        ? '/mentor/dashboard'
        : '/student/dashboard';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-brand-950 to-indigo-900 py-20 text-white sm:py-28">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 animate-fade-in-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-accent-400">
                <FiAward className="h-3.5 w-3.5" />
                Annual University Innovation Showcase
              </span>
              <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Where Student Ideas Become{' '}
                <span className="bg-gradient-to-r from-accent-400 to-indigo-300 bg-clip-text text-transparent">
                  Real-World Innovations
                </span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Submit capstone and research projects, collaborate in teams, receive
                structured mentor reviews, earn rubric evaluations, and exhibit live at
                InnoExpo.
              </p>

              {/* 9. Login & Registration CTA Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                {isAuthenticated ? (
                  <Link
                    to={dashboardRoute}
                    className="inline-flex items-center gap-2 rounded-xl bg-accent-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-accent-400"
                  >
                    Open My Dashboard
                    <FiArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 rounded-xl bg-accent-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-accent-400"
                    >
                      Register for Expo
                      <FiArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                    >
                      Sign In
                    </Link>
                  </>
                )}
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/30 px-5 py-3 text-sm font-semibold text-indigo-100 transition hover:bg-white/10"
                >
                  Browse Showcase
                </Link>
              </div>
            </div>

            {/* 2. Project Expo Introduction Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md shadow-2xl">
                <h2 className="font-display text-lg font-bold text-white">
                  Expo Highlights at a Glance
                </h2>
                <p className="mt-1 text-sm text-indigo-100/80">
                  End-to-end digital coordination from abstract submission to live booth
                  evaluation.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-slate-900/60 p-4">
                    <p className="text-2xl font-extrabold text-accent-400">
                      {showcaseProjects.length}+
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-300">
                      Published Projects
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-900/60 p-4">
                    <p className="text-2xl font-extrabold text-indigo-300">
                      {categories.length}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-300">
                      Innovation Tracks
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-900/60 p-4">
                    <p className="text-2xl font-extrabold text-emerald-400">100</p>
                    <p className="mt-1 text-xs font-medium text-slate-300">
                      Rubric Marks Scale
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-900/60 p-4">
                    <p className="text-2xl font-extrabold text-amber-300">
                      {schedules.length}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-300">
                      Assigned Booths
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. About the Expo */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
            How InnoExpo Works
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-900">
            Structured From Idea to Public Exhibition
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
            Every project progresses through transparent, mentor-guided milestones before
            earning a booth on the main expo floor.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: FiCode,
              title: '1. Student Teams Submit',
              text: 'Students form teams, submit abstracts and technical docs, and track live status updates.',
            },
            {
              icon: FiCheckCircle,
              title: '2. Mentors Review & Evaluate',
              text: 'Assigned faculty mentors request revisions or approve and grade projects on a 100-point rubric.',
            },
            {
              icon: FiMapPin,
              title: '3. Admin Schedules & Publishes',
              text: 'Administrators assign expo booths, publish top projects, and share live results with visitors.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card-surface p-6 hover:shadow-md">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {error && (
        <div className="mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
          <ErrorMessage message={error} onRetry={loadHomeData} />
        </div>
      )}

      {loading ? (
        <div className="py-12">
          <LoadingSpinner message="Loading featured projects, categories, and schedule..." />
        </div>
      ) : (
        <>
          {/* 4. Project Categories */}
          <section className="border-y border-slate-200/80 bg-white py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
                    Expo Tracks
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                    Project Categories
                  </h2>
                </div>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  Filter showcase by category
                  <FiArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {categories.length === 0 ? (
                <p className="mt-6 text-sm text-slate-500">
                  Categories will appear here once configured by the Expo Admin.
                </p>
              ) : (
                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {categories.map((cat) => (
                    <Link
                      key={cat._id}
                      to={`/projects?category=${cat._id}`}
                      className="card-surface flex items-start gap-4 p-5 hover:border-brand-300 hover:shadow-md"
                    >
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-brand-600">
                        <FiLayers className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate font-display text-base font-bold text-slate-900">
                            {cat.name}
                          </h3>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                            {cat.projectCount || 0}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                          {cat.description || 'Explore student innovations in this track.'}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 5. Featured Projects */}
          {featuredProjects.length > 0 && (
            <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-600">
                    <FiStar className="h-3.5 w-3.5" />
                    Spotlight Picks
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                    Featured Expo Projects
                  </h2>
                </div>
              </div>
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredProjects.map((project) => (
                  <ProjectCard key={project._id} project={project} />
                ))}
              </div>
            </section>
          )}

          {/* 6. Published Project Showcase */}
          <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
                  Public Exhibition
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                  Published Project Showcase
                </h2>
              </div>
              <Link to="/projects" className="btn-secondary">
                View All Projects
                <FiArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {showcaseProjects.length === 0 ? (
              <div className="card-surface mt-8 p-10 text-center text-sm text-slate-500">
                No published projects yet. Once mentors evaluate and admins publish
                projects, they will be showcased here.
              </div>
            ) : (
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {showcaseProjects.map((project) => (
                  <ProjectCard key={project._id} project={project} />
                ))}
              </div>
            )}
          </section>

          {/* 7. Expo Schedule */}
          <section className="border-t border-slate-200 bg-white py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
                    Event Floor Plan
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                    Expo Schedule & Booth Assignments
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <FiCalendar className="h-4 w-4 text-brand-600" />
                  Live from MongoDB Atlas
                </span>
              </div>

              {schedules.length === 0 ? (
                <div className="card-surface mt-6 p-8 text-center text-sm text-slate-500">
                  Expo schedule slots will be published shortly.
                </div>
              ) : (
                <div className="card-surface mt-8 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-5 py-3.5">Booth</th>
                          <th className="px-5 py-3.5">Project</th>
                          <th className="px-5 py-3.5">Team / Presenter</th>
                          <th className="px-5 py-3.5">Date & Time</th>
                          <th className="px-5 py-3.5">Venue</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {schedules.map((slot) => (
                          <tr key={slot._id} className="hover:bg-slate-50/70">
                            <td className="whitespace-nowrap px-5 py-3.5">
                              <span className="rounded-lg bg-brand-50 px-2.5 py-1 font-bold text-brand-700">
                                {slot.boothNumber}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 font-semibold text-slate-900">
                              {slot.projectId?.title || 'Expo Project'}
                            </td>
                            <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                              <span className="inline-flex items-center gap-1.5">
                                <FiUsers className="h-3.5 w-3.5 text-slate-400" />
                                {slot.projectId?.team?.teamName ||
                                  slot.projectId?.studentId?.name ||
                                  'Team'}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                              {slot.date} • {slot.time}
                            </td>
                            <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                              {slot.venue}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* 8. Contact Section */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-3xl bg-slate-900 p-8 text-white shadow-xl lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-accent-400">
              Contact Committee
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold">
              Questions About Booths or Submissions?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Reach out to the university expo organizing team for technical submission
              guidance, mentor pairing inquiries, or visitor passes.
            </p>
            <div className="mt-6 space-y-3 text-sm text-slate-300">
              <p className="flex items-center gap-2.5">
                <FiMapPin className="h-4 w-4 text-accent-400" />
                Main Engineering Exhibition Hall, Campus Block A
              </p>
              <p className="flex items-center gap-2.5">
                <FiMail className="h-4 w-4 text-accent-400" />
                expo-committee@university.edu
              </p>
            </div>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="space-y-4 rounded-2xl bg-white/5 p-6 backdrop-blur lg:col-span-7"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-1 block text-xs font-semibold text-slate-300">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  value={contactForm.name}
                  onChange={(e) =>
                    setContactForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Jane Doe"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent-400 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-1 block text-xs font-semibold text-slate-300">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={contactForm.email}
                  onChange={(e) =>
                    setContactForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="jane@university.edu"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent-400 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label htmlFor="contact-msg" className="mb-1 block text-xs font-semibold text-slate-300">
                Message
              </label>
              <textarea
                id="contact-msg"
                rows={3}
                value={contactForm.message}
                onChange={(e) =>
                  setContactForm((prev) => ({ ...prev, message: e.target.value }))
                }
                placeholder="Tell us how we can assist you..."
                className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-accent-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-accent-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-accent-400"
            >
              <FiSend className="h-4 w-4" />
              Send Message
            </button>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}
