import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEye, FiPlusCircle, FiSearch, FiTrash2 } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import ProjectTable from '../../components/ProjectTable';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { projectApi } from '../../services/api';
import { PROJECT_STATUSES } from '../../utils/constants';
import { showConfirm, showError, showSuccess } from '../../utils/alerts';

export default function StudentProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await projectApi.listMine({
        search: search.trim(),
        status: statusFilter,
      });
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message || 'Failed to load your projects.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleDelete = async (project) => {
    const confirmed = await showConfirm({
      title: 'Delete Project?',
      text: `This will permanently delete "${project.title}" and its uploaded files.`,
      confirmText: 'Delete Project',
      danger: true,
    });
    if (!confirmed) return;

    try {
      await projectApi.remove(project._id);
      showSuccess('Deleted', 'Project removed successfully.');
      loadProjects();
    } catch (err) {
      showError('Cannot Delete', err.message);
    }
  };

  return (
    <DashboardLayout
      title="My Projects"
      subtitle="Track submissions, mentor feedback, and evaluation scores"
      actions={
        <Link to="/student/projects/create" className="btn-primary py-2 text-xs sm:text-sm">
          <FiPlusCircle className="h-4 w-4" />
          New Project
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="card-surface p-4">
          <div className="grid gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-8">
              <FiSearch className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your projects..."
                className="input-field pl-10"
              />
            </div>
            <div className="sm:col-span-4">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field"
              >
                <option value="">All Statuses</option>
                {PROJECT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <ErrorMessage message={error} onRetry={loadProjects} />

        {loading ? (
          <LoadingSpinner message="Loading your projects..." />
        ) : (
          <ProjectTable
            projects={projects}
            showStudent={false}
            emptyMessage="No projects match your filters. Click 'New Project' to submit one."
            renderActions={(project) => (
              <>
                <Link
                  to={`/student/projects/${project._id}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                >
                  <FiEye className="h-3.5 w-3.5" />
                  Manage
                </Link>
                {['Draft', 'Submitted', 'Rejected'].includes(project.status) && (
                  <button
                    type="button"
                    onClick={() => handleDelete(project)}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <FiTrash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                )}
              </>
            )}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
