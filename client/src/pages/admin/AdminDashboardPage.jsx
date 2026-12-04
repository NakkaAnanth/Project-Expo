import { Link } from 'react-router-dom';
import {
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiFolder,
  FiGlobe,
  FiLayers,
  FiUserCheck,
  FiUsers,
} from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardCard from '../../components/DashboardCard';
import ProjectTable from '../../components/ProjectTable';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import useFetchData from '../../hooks/useFetchData';
import { adminApi } from '../../services/api';

export default function AdminDashboardPage() {
  const { data, loading, error, refetch } = useFetchData(
    () => adminApi.dashboard(),
    []
  );

  const stats = data?.stats || {};
  const statusBreakdown = data?.statusBreakdown || {};
  const recentProjects = data?.recentProjects || [];
  const topEvaluations = data?.topEvaluations || [];

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Overview of students, mentors, submissions, evaluations, and expo schedule"
      actions={
        <Link to="/admin/mentors" className="btn-primary py-2 text-xs sm:text-sm">
          <FiUserCheck className="h-4 w-4" />
          Assign Mentors
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner message="Loading admin analytics..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DashboardCard
              title="Total Students"
              value={stats.totalStudents ?? 0}
              subtitle={`${stats.totalUsers ?? 0} total platform users`}
              icon={FiUsers}
              accent="indigo"
            />
            <DashboardCard
              title="Active Mentors"
              value={stats.totalMentors ?? 0}
              subtitle={`${stats.pendingAssignments ?? 0} project(s) awaiting mentor`}
              icon={FiUserCheck}
              accent="cyan"
            />
            <DashboardCard
              title="Submitted Projects"
              value={stats.totalProjects ?? 0}
              subtitle={`${stats.totalCategories ?? 0} categories configured`}
              icon={FiFolder}
              accent="amber"
            />
            <DashboardCard
              title="Published Showcase"
              value={stats.publishedProjects ?? 0}
              subtitle={`${stats.totalSchedules ?? 0} booth(s) scheduled`}
              icon={FiGlobe}
              accent="emerald"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <section className="card-surface p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                  <FiLayers className="h-5 w-5 text-brand-600" />
                  Project Pipeline Breakdown
                </h2>
                <Link
                  to="/admin/projects"
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  Manage all projects
                </Link>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {Object.entries(statusBreakdown).map(([status, count]) => (
                  <div
                    key={status}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <p className="text-xs font-medium text-slate-500">{status}</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">{count}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="card-surface p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                  <FiAward className="h-5 w-5 text-violet-600" />
                  Top Evaluated Projects
                </h2>
                <Link
                  to="/admin/reports"
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  Full report
                </Link>
              </div>
              {topEvaluations.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No project evaluations recorded yet.
                </p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {topEvaluations.map((ev, idx) => (
                    <div
                      key={ev._id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">
                          #{idx + 1} {ev.projectId?.title || 'Project'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {ev.projectId?.category?.name} • Judge: {ev.mentorId?.name}
                        </p>
                      </div>
                      <span className="ml-2 flex-shrink-0 rounded-lg bg-violet-100 px-2.5 py-1 text-xs font-extrabold text-violet-800">
                        {ev.totalScore}/100
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Recent Submissions
              </h2>
              <div className="flex gap-2">
                <Link to="/admin/schedules" className="btn-secondary py-1.5 text-xs">
                  <FiCalendar className="h-3.5 w-3.5" />
                  Schedules
                </Link>
                <Link to="/admin/projects" className="btn-secondary py-1.5 text-xs">
                  <FiCheckCircle className="h-3.5 w-3.5" />
                  Publish Projects
                </Link>
              </div>
            </div>
            <ProjectTable
              projects={recentProjects}
              emptyMessage="No projects submitted yet."
              renderActions={(project) => (
                <Link
                  to="/admin/projects"
                  className="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                >
                  Manage
                </Link>
              )}
            />
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
