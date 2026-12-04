import { Link } from 'react-router-dom';
import {
  FiAlertCircle,
  FiAward,
  FiCheckCircle,
  FiClipboard,
  FiFolder,
} from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardCard from '../../components/DashboardCard';
import ProjectTable from '../../components/ProjectTable';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import useFetchData from '../../hooks/useFetchData';
import useAuth from '../../hooks/useAuth';
import { mentorApi } from '../../services/api';

export default function MentorDashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetchData(
    () => mentorApi.dashboard(),
    []
  );

  const stats = data?.stats || {};
  const recentProjects = data?.recentProjects || [];

  return (
    <DashboardLayout
      title="Mentor Dashboard"
      subtitle={`Faculty Workspace — ${user?.name || 'Mentor'}`}
      actions={
        <Link to="/mentor/reviews" className="btn-primary py-2 text-xs sm:text-sm">
          <FiClipboard className="h-4 w-4" />
          Review Queue
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner message="Loading mentor workspace..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DashboardCard
              title="Assigned Projects"
              value={stats.totalAssigned ?? 0}
              subtitle="Total projects under your mentorship"
              icon={FiFolder}
              accent="indigo"
            />
            <DashboardCard
              title="Pending Review"
              value={stats.underReview ?? 0}
              subtitle="Awaiting feedback or approval"
              icon={FiAlertCircle}
              accent="amber"
            />
            <DashboardCard
              title="Approved"
              value={stats.approved ?? 0}
              subtitle="Ready for rubric evaluation"
              icon={FiCheckCircle}
              accent="emerald"
            />
            <DashboardCard
              title="Evaluated"
              value={stats.evaluated ?? 0}
              subtitle="Scored out of 100 marks"
              icon={FiAward}
              accent="violet"
            />
          </div>

          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Recently Assigned Projects
              </h2>
              <Link
                to="/mentor/assigned-projects"
                className="text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                View all assigned
              </Link>
            </div>

            <ProjectTable
              projects={recentProjects}
              showMentor={false}
              emptyMessage="No projects have been assigned to you by the Admin yet."
              renderActions={(project) => (
                <>
                  <Link
                    to="/mentor/reviews"
                    className="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                  >
                    Review
                  </Link>
                  {['Approved', 'Evaluated', 'Published'].includes(project.status) && (
                    <Link
                      to="/mentor/evaluations"
                      className="rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100"
                    >
                      Evaluate
                    </Link>
                  )}
                </>
              )}
            />
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
