import { useCallback, useEffect, useState } from 'react';
import { FiCalendar, FiTrash2 } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { adminApi, scheduleApi } from '../../services/api';
import { validateScheduleForm } from '../../utils/validators';
import { showConfirm, showError, showSuccess } from '../../utils/alerts';

export default function AdminSchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({
    projectId: '',
    date: '',
    time: '10:00 AM - 01:00 PM',
    venue: 'Main Engineering Exhibition Hall',
    boothNumber: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [schRes, projRes] = await Promise.all([
        scheduleApi.list(),
        adminApi.projects(),
      ]);
      setSchedules(schRes.schedules || []);
      setProjects(projRes.projects || []);
    } catch (err) {
      setError(err.message || 'Failed to load expo schedules.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (e) => {
    e.preventDefault();
    const validationErrors = validateScheduleForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      const res = await scheduleApi.save(form);
      setForm((prev) => ({ ...prev, projectId: '', boothNumber: '' }));
      setErrors({});
      showSuccess('Schedule Saved', res.message);
      loadData();
    } catch (err) {
      showError('Schedule Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (schedule) => {
    const confirmed = await showConfirm({
      title: 'Remove Schedule?',
      text: `Remove Booth ${schedule.boothNumber}?`,
      confirmText: 'Remove',
      danger: true,
    });
    if (!confirmed) return;

    try {
      const res = await scheduleApi.remove(schedule._id);
      showSuccess('Removed', res.message);
      loadData();
    } catch (err) {
      showError('Delete Failed', err.message);
    }
  };

  const eligibleProjects = projects.filter((p) =>
    ['Approved', 'Evaluated', 'Published'].includes(p.status)
  );

  return (
    <DashboardLayout
      title="Expo Schedules & Booths"
      subtitle="Assign dates, venues, and booth numbers to approved projects"
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="card-surface p-6 lg:col-span-4">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
            <FiCalendar className="h-5 w-5 text-brand-600" />
            Schedule Booth Slot
          </h2>
          <form onSubmit={handleSave} className="mt-4 space-y-4">
            <div>
              <label className="input-label">Approved / Evaluated Project</label>
              <select
                value={form.projectId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, projectId: e.target.value }))
                }
                className="input-field"
              >
                <option value="">Select project...</option>
                {eligibleProjects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title} ({p.status})
                  </option>
                ))}
              </select>
              {errors.projectId && (
                <p className="mt-1 text-xs text-rose-600">{errors.projectId}</p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="input-label">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                  className="input-field"
                />
                {errors.date && (
                  <p className="mt-1 text-xs text-rose-600">{errors.date}</p>
                )}
              </div>
              <div>
                <label className="input-label">Booth Number</label>
                <input
                  value={form.boothNumber}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, boothNumber: e.target.value }))
                  }
                  placeholder="A-101"
                  className="input-field"
                />
                {errors.boothNumber && (
                  <p className="mt-1 text-xs text-rose-600">{errors.boothNumber}</p>
                )}
              </div>
            </div>

            <div>
              <label className="input-label">Time Slot</label>
              <input
                value={form.time}
                onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}
                placeholder="10:00 AM - 01:00 PM"
                className="input-field"
              />
              {errors.time && (
                <p className="mt-1 text-xs text-rose-600">{errors.time}</p>
              )}
            </div>

            <div>
              <label className="input-label">Venue</label>
              <input
                value={form.venue}
                onChange={(e) => setForm((p) => ({ ...p, venue: e.target.value }))}
                placeholder="Innovation Hall A"
                className="input-field"
              />
              {errors.venue && (
                <p className="mt-1 text-xs text-rose-600">{errors.venue}</p>
              )}
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Saving...' : 'Save Schedule'}
            </button>
          </form>
        </section>

        <section className="lg:col-span-8">
          <ErrorMessage message={error} onRetry={loadData} />

          {loading ? (
            <LoadingSpinner message="Loading schedules..." />
          ) : schedules.length === 0 ? (
            <div className="card-surface p-8 text-center text-sm text-slate-500">
              No booth schedules assigned yet.
            </div>
          ) : (
            <div className="card-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3.5">Booth</th>
                      <th className="px-4 py-3.5">Project</th>
                      <th className="px-4 py-3.5">Date &amp; Time</th>
                      <th className="px-4 py-3.5">Venue</th>
                      <th className="px-4 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {schedules.map((sch) => (
                      <tr key={sch._id} className="hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span className="rounded-lg bg-brand-50 px-2.5 py-1 font-bold text-brand-700">
                            {sch.boothNumber}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-slate-900">
                            {sch.projectId?.title || 'Project'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {sch.projectId?.team?.teamName ||
                              sch.projectId?.studentId?.name}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                          {sch.date} • {sch.time}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">{sch.venue}</td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete(sch)}
                            className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <FiTrash2 className="inline h-3.5 w-3.5" />
                          </button>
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
    </DashboardLayout>
  );
}
