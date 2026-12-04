import { FiAward, FiBarChart2, FiLayers, FiUsers } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardCard from '../../components/DashboardCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import useFetchData from '../../hooks/useFetchData';
import { adminApi } from '../../services/api';

export default function AdminReportsPage() {
  const { data, loading, error, refetch } = useFetchData(
    () => adminApi.reports(),
    []
  );

  const reports = data?.reports || {};
  const categoryStats = reports.categoryStats || [];
  const evaluations = reports.evaluations || [];
  const mentorWorkload = reports.mentorWorkload || [];
  const maxCategoryCount = Math.max(
    1,
    ...categoryStats.map((item) => item.total || 0)
  );

  return (
    <DashboardLayout
      title="Reports & Evaluation Leaderboard"
      subtitle="Comprehensive analytics across categories, mentor workload, and rubric marks"
    >
      {loading ? (
        <LoadingSpinner message="Generating expo reports..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <DashboardCard
              title="Average Score"
              value={`${reports.averageScore ?? 0}/100`}
              subtitle="Across evaluated projects"
              icon={FiAward}
              accent="violet"
            />
            <DashboardCard
              title="Evaluated Projects"
              value={evaluations.length}
              subtitle="Total graded submissions"
              icon={FiBarChart2}
              accent="indigo"
            />
            <DashboardCard
              title="Active Mentors Assigned"
              value={mentorWorkload.length}
              subtitle="Mentors with active projects"
              icon={FiUsers}
              accent="cyan"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="card-surface p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <FiLayers className="h-5 w-5 text-brand-600" />
                Submissions by Category
              </h2>
              {categoryStats.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">No project data yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {categoryStats.map((item) => (
                    <div key={item.name}>
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>{item.name}</span>
                        <span>{item.total}</span>
                      </div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-brand-600 transition-all duration-500"
                          style={{
                            width: `${Math.round((item.total / maxCategoryCount) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="card-surface p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <FiUsers className="h-5 w-5 text-accent-600" />
                Mentor Workload Distribution
              </h2>
              {mentorWorkload.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">No mentor assignments yet.</p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {mentorWorkload.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          {item.mentorName || 'Mentor'}
                        </p>
                        <p className="text-xs text-slate-500">{item.mentorEmail}</p>
                      </div>
                      <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700">
                        {item.assignedCount} assigned
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Complete Evaluation Scoreboard
            </h2>
            {evaluations.length === 0 ? (
              <div className="card-surface mt-4 p-8 text-center text-sm text-slate-500">
                No project evaluations recorded yet.
              </div>
            ) : (
              <div className="card-surface mt-4 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Rank</th>
                        <th className="px-4 py-3">Project</th>
                        <th className="px-4 py-3">Student</th>
                        <th className="px-4 py-3">Mentor</th>
                        <th className="px-4 py-3">Innov</th>
                        <th className="px-4 py-3">Tech</th>
                        <th className="px-4 py-3">Prob</th>
                        <th className="px-4 py-3">Pres</th>
                        <th className="px-4 py-3">Docs</th>
                        <th className="px-4 py-3">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {evaluations.map((ev, idx) => (
                        <tr key={ev._id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-bold text-slate-500">
                            #{idx + 1}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-900">
                            {ev.projectId?.title}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {ev.projectId?.studentId?.name}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {ev.mentorId?.name}
                          </td>
                          <td className="px-4 py-3">{ev.innovation}</td>
                          <td className="px-4 py-3">{ev.technicalImplementation}</td>
                          <td className="px-4 py-3">{ev.problemSolving}</td>
                          <td className="px-4 py-3">{ev.presentation}</td>
                          <td className="px-4 py-3">{ev.documentation}</td>
                          <td className="px-4 py-3 font-extrabold text-violet-700">
                            {ev.totalScore}/100
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
