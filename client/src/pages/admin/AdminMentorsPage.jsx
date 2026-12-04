import { useCallback, useEffect, useState } from 'react';
import { FiUserCheck } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { adminApi } from '../../services/api';
import { showError, showSuccess } from '../../utils/alerts';

export default function AdminMentorsPage() {
  const [mentors, setMentors] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState('');
  const [mentorId, setMentorId] = useState('');
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [mentorRes, projRes] = await Promise.all([
        adminApi.mentors(),
        adminApi.projects(),
      ]);
      setMentors(mentorRes.mentors || []);
      setProjects(projRes.projects || []);
    } catch (err) {
      setError(err.message || 'Failed to load mentors and projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!projectId || !mentorId) {
      showError('Selection Required', 'Select both a project and a mentor.');
      return;
    }
    setAssigning(true);
    try {
      const res = await adminApi.assignMentor({ projectId, mentorId });
      setProjectId('');
      setMentorId('');
      showSuccess('Mentor Assigned', res.message);
      loadData();
    } catch (err) {
      showError('Assignment Failed', err.message);
    } finally {
      setAssigning(false);
    }
  };

  const unassignedProjects = projects.filter(
    (p) => !p.mentorId && p.status !== 'Draft'
  );

  return (
    <DashboardLayout
      title="Mentors & Assignments"
      subtitle="Pair submitted student projects with faculty mentors"
    >
      <ErrorMessage message={error} onRetry={loadData} />

      {loading ? (
        <LoadingSpinner message="Loading mentors..." />
      ) : (
        <div className="space-y-8">
          <section className="card-surface p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <FiUserCheck className="h-5 w-5 text-brand-600" />
              Assign Mentor to Project
            </h2>
            <form onSubmit={handleAssign} className="mt-4 grid gap-4 md:grid-cols-12">
              <div className="md:col-span-5">
                <label className="input-label">Project</label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select project...</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.title} ({p.status})
                      {p.mentorId ? ` — Current: ${p.mentorId.name}` : ' — Unassigned'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-5">
                <label className="input-label">Mentor</label>
                <select
                  value={mentorId}
                  onChange={(e) => setMentorId(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select mentor...</option>
                  {mentors.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} ({m.profile?.specialization || 'General'})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end md:col-span-2">
                <button
                  type="submit"
                  disabled={assigning}
                  className="btn-primary w-full"
                >
                  {assigning ? 'Saving...' : 'Assign'}
                </button>
              </div>
            </form>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Faculty Mentor Directory ({mentors.length})
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {mentors.map((mentor) => (
                <div key={mentor._id} className="card-surface p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {mentor.name}
                      </h3>
                      <p className="text-xs text-slate-500">{mentor.email}</p>
                    </div>
                    <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700">
                      {mentor.assignedProjectsCount} Project(s)
                    </span>
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-slate-600">
                    <p>
                      <strong>Department:</strong>{' '}
                      {mentor.profile?.department || 'Not specified'}
                    </p>
                    <p>
                      <strong>Specialization:</strong>{' '}
                      {mentor.profile?.specialization || 'Not specified'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Submitted Projects Awaiting Mentor ({unassignedProjects.length})
            </h2>
            {unassignedProjects.length === 0 ? (
              <div className="card-surface mt-4 p-6 text-sm text-slate-500">
                All submitted projects currently have an assigned mentor.
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {unassignedProjects.map((p) => (
                  <div
                    key={p._id}
                    className="card-surface flex items-center justify-between p-4"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{p.title}</p>
                      <p className="text-xs text-slate-500">
                        Student: {p.studentId?.name} • {p.category?.name}
                      </p>
                    </div>
                    <StatusBadge status={p.status} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
