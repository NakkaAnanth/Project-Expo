import { useCallback, useEffect, useState } from 'react';
import { FiDownload, FiEye, FiSearch } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import ProjectTable from '../../components/ProjectTable';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { downloadProtectedFile, mentorApi } from '../../services/api';
import { PROJECT_STATUSES } from '../../utils/constants';
import { showError } from '../../utils/alerts';

export default function MentorAssignedProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await mentorApi.assignedProjects({
        search: search.trim(),
        status: statusFilter,
      });
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message || 'Failed to load assigned projects.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleDownload = async (file) => {
    try {
      await downloadProtectedFile(file._id, file.originalName);
    } catch (err) {
      showError('Download Failed', err.message);
    }
  };

  return (
    <DashboardLayout
      title="Assigned Projects"
      subtitle="Inspect project abstracts, team details, and submitted documents"
    >
      <div className="space-y-6">
        <div className="card-surface p-4">
          <div className="grid gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-8">
              <FiSearch className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search assigned projects..."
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
          <LoadingSpinner message="Loading assigned projects..." />
        ) : (
          <ProjectTable
            projects={projects}
            showMentor={false}
            emptyMessage="No projects currently match your filter."
            renderActions={(project) => (
              <button
                type="button"
                onClick={() => setSelectedProject(project)}
                className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
              >
                <FiEye className="h-3.5 w-3.5" />
                Inspect
              </button>
            )}
          />
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title || 'Project Details'}
        subtitle={selectedProject?.category?.name || ''}
        size="xl"
      >
        {selectedProject && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge status={selectedProject.status} />
              <span className="text-slate-600">
                Student: <strong>{selectedProject.studentId?.name}</strong> (
                {selectedProject.studentId?.email})
              </span>
            </div>

            {selectedProject.team && (
              <p className="text-slate-600">
                Team <strong>{selectedProject.team.teamName}</strong>:{' '}
                {selectedProject.team.members?.map((m) => m.name).join(', ')}
              </p>
            )}

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Abstract
              </h4>
              <p className="mt-1 leading-relaxed text-slate-700">
                {selectedProject.abstract}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Technical Description
              </h4>
              <p className="mt-1 whitespace-pre-line leading-relaxed text-slate-700">
                {selectedProject.description}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Submitted Documents ({selectedProject.files?.length || 0})
              </h4>
              {!selectedProject.files || selectedProject.files.length === 0 ? (
                <p className="mt-1 text-slate-500">No files uploaded yet.</p>
              ) : (
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {selectedProject.files.map((file) => (
                    <button
                      key={file._id}
                      type="button"
                      onClick={() => handleDownload(file)}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left hover:border-brand-300"
                    >
                      <span className="truncate font-medium text-slate-800">
                        {file.originalName}
                      </span>
                      <FiDownload className="h-4 w-4 text-brand-600" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
