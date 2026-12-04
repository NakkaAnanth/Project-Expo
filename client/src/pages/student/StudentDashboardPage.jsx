import { Link } from 'react-router-dom';
import {
  FiAlertTriangle,
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiFolder,
  FiMapPin,
  FiPlusCircle,
} from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardCard from '../../components/DashboardCard';
import ProjectCard from '../../components/ProjectCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import useFetchData from '../../hooks/useFetchData';
import useAuth from '../../hooks/useAuth';
import { studentApi } from '../../services/api';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetchData(
    () => studentApi.dashboard(),
    []
  );

  const stats = data?.stats || {};
  const projects = data?.projects || [];
  const teams = data?.teams || [];
  const revisionProjects = projects.filter((p) => p.status === 'Revision Requested');
  const scheduledProjects = projects.filter((p) => p.schedule);

  return (
    <DashboardLayout
      title="Student Dashboard"
      subtitle={`Welcome back, ${user?.name || 'Student'}`}
      actions={
        <Link to="/student/projects/create" className="btn-primary py-2 text-xs sm:text-sm">
          <FiPlusCircle className="h-4 w-4" />
          New Project
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner message="Loading your dashboard..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DashboardCard
              title="Total Projects"
              value={stats.totalProjects ?? 0}
              subtitle={`${stats.teamsCount ?? 0} active team(s)`}
              icon={FiFolder}
              accent="indigo"
            />
            <DashboardCard
              title="Submitted / In Review"
              value={stats.submittedOrReview ?? 0}
              subtitle="Awaiting mentor decision"
              icon={FiClock}
              accent="cyan"
            />
            <DashboardCard
              title="Revision Requested"
              value={stats.revisionRequested ?? 0}
              subtitle="Action required"
              icon={FiAlertTriangle}
              accent="amber"
            />
            <DashboardCard
              title="Approved & Published"
              value={stats.approvedOrPublished ?? 0}
              subtitle="Ready for or live at expo"
              icon={FiCheckCircle}
              accent="emerald"
            />
          </div>

          {revisionProjects.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <FiAlertTriangle className="mt-0.5 h-5 w-5 text-amber-600" />
                  <div>
                    <h2 className="font-display text-base font-bold text-amber-900">
                      Mentor Requested Revisions ({revisionProjects.length})
                    </h2>
                    <p className="mt-0.5 text-sm text-amber-800">
                      Review the mentor comments and resubmit your updated project files.
                    </p>
                  </div>
                </div>
                <Link
                  to={`/student/projects/${revisionProjects[0]._id}`}
                  className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-amber-700"
                >
                  Open Revision Details
                </Link>
              </div>
            </div>
          )}

          <section>
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Your Expo Projects
              </h2>
              <Link
                to="/student/projects"
                className="text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                View all
              </Link>
            </div>

            {projects.length === 0 ? (
              <div className="card-surface mt-4 p-10 text-center">
                <p className="font-semibold text-slate-800">
                  You haven&apos;t created any expo projects yet.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Register your project proposal and deliverables to enter the expo workflow.
                </p>
                <Link to="/student/projects/create" className="btn-primary mt-5">
                  <FiPlusCircle className="h-4 w-4" />
                  Create First Project
                </Link>
              </div>
            ) : (
              <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {projects.slice(0, 6).map((project) => (
                  <ProjectCard
                    key={project._id}
                    project={project}
                    detailPath={`/student/projects/${project._id}`}
                    showStatus
                  />
                ))}
              </div>
            )}
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="card-surface p-6">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                  <FiCalendar className="h-5 w-5 text-brand-600" />
                  Expo Booth & Schedule
                </h3>
              </div>
              {scheduledProjects.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  Booth numbers and presentation slots appear here once assigned by Admin.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {scheduledProjects.map((project) => (
                    <div
                      key={project._id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{project.title}</p>
                        <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-600">
                          <FiMapPin className="h-3.5 w-3.5 text-brand-600" />
                          {project.schedule.venue} • {project.schedule.date} (
                          {project.schedule.time})
                        </p>
                      </div>
                      <span className="rounded-lg bg-brand-600 px-3 py-1 text-xs font-bold text-white">
                        Booth {project.schedule.boothNumber}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="card-surface p-6">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                  <FiAward className="h-5 w-5 text-violet-600" />
                  My Teams ({teams.length})
                </h3>
                <Link
                  to="/student/profile"
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  Manage Teams
                </Link>
              </div>
              {teams.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  You are not part of a team yet. Create or join a team in Profile & Teams.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {teams.map((team) => (
                    <div
                      key={team._id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm"
                    >
                      <p className="font-semibold text-slate-900">{team.teamName}</p>
                      <p className="mt-1 text-xs text-slate-600">
                        Members: {team.members?.map((m) => m.name).join(', ')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
