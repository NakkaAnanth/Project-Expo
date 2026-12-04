import { useCallback, useEffect, useState } from 'react';
import { FiDownload, FiEye, FiGlobe, FiSearch, FiStar, FiUserCheck } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import ProjectTable from '../../components/ProjectTable';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import {
  adminApi,
  categoryApi,
  downloadProtectedFile,
} from '../../services/api';
import { PROJECT_STATUSES } from '../../utils/constants';
import { showError, showSuccess } from '../../utils/alerts';

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [assignModalProject, setAssignModalProject] = useState(null);
  const [selectedMentorId, setSelectedMentorId] = useState('');
  const [detailProject, setDetailProject] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [projRes, catRes, mentorRes] = await Promise.all([
        adminApi.projects({
          search: search.trim(),
          status: statusFilter,
          category: categoryFilter,
        }),
        categoryApi.list(),
        adminApi.mentors(),
      ]);
      setProjects(projRes.projects || []);
      setCategories(catRes.categories || []);
      setMentors(mentorRes.mentors || []);
    } catch (err) {
      setError(err.message || 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAssignMentor = async (e) => {
    e.preventDefault();
    if (!selectedMentorId) {
      showError('Select Mentor', 'Please select a mentor to assign.');
      return;
    }
    try {
      const res = await adminApi.assignMentor({
        projectId: assignModalProject._id,
        mentorId: selectedMentorId,
      });
      setAssignModalProject(null);
      setSelectedMentorId('');
      showSuccess('Mentor Assigned', res.message);
      loadData();
    } catch (err) {
      showError('Assignment Failed', err.message);
    }
  };

  const handlePublishToggle = async (project, publish, isFeatured = project.isFeatured) => {
    try {
      const res = await adminApi.publishProject(project._id, {
        publish,
        isFeatured,
      });
      showSuccess('Updated Showcase', res.message);
      loadData();
    } catch (err) {
      showError('Publish Error', err.message);
    }
  };

  const handleDownload = async (file) => {
    try {
      await downloadProtectedFile(file._id, file.originalName);
    } catch (err) {
      showError('Download Failed', err.message);
    }
  };

  return (
    <DashboardLayout
      title="All Expo Projects"
      subtitle="Assign mentors, monitor review progress, and publish approved projects"
    >
      <div className="space-y-6">
        <div className="card-surface p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <FiSearch className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, abstract, tech stack..."
                className="input-field pl-10"
              />
            </div>
            <div className="md:col-span-4">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="input-field"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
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

        <ErrorMessage message={error} onRetry={loadData} />

        {loading ? (
          <LoadingSpinner message="Loading all projects..." />
        ) : (
          <ProjectTable
            projects={projects}
            emptyMessage="No projects match your filters."
            renderActions={(project) => (
              <>
                <button
                  type="button"
                  onClick={() => setDetailProject(project)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <FiEye className="h-3.5 w-3.5" />
                  View
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAssignModalProject(project);
                    setSelectedMentorId(project.mentorId?._id || '');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                >
                  <FiUserCheck className="h-3.5 w-3.5" />
                  {project.mentorId ? 'Reassign' : 'Assign Mentor'}
                </button>
                {['Approved', 'Evaluated'].includes(project.status) && (
                  <button
                    type="button"
                    onClick={() => handlePublishToggle(project, true, false)}
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-50 px-2.5 py-1.5 text-xs font-semibold text-cyan-800 hover:bg-cyan-100"
                  >
                    <FiGlobe className="h-3.5 w-3.5" />
                    Publish
                  </button>
                )}
                {project.status === 'Published' && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        handlePublishToggle(project, true, !project.isFeatured)
                      }
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                        project.isFeatured
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <FiStar className="h-3.5 w-3.5" />
                      {project.isFeatured ? 'Featured' : 'Feature'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePublishToggle(project, false, false)}
                      className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Unpublish
                    </button>
                  </>
                )}
              </>
            )}
          />
        )}
      </div>

      <Modal
        isOpen={Boolean(assignModalProject)}
        onClose={() => setAssignModalProject(null)}
        title="Assign Mentor"
        subtitle={assignModalProject?.title || ''}
        size="md"
      >
        <form onSubmit={handleAssignMentor} className="space-y-4">
          <div>
            <label className="input-label">Select Faculty Mentor</label>
            <select
              value={selectedMentorId}
              onChange={(e) => setSelectedMentorId(e.target.value)}
              className="input-field"
            >
              <option value="">Choose a mentor...</option>
              {mentors.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name} ({m.profile?.specialization || m.email}) —{' '}
                  {m.assignedProjectsCount} assigned
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAssignModalProject(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Assignment
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(detailProject)}
        onClose={() => setDetailProject(null)}
        title={detailProject?.title || 'Project Details'}
        subtitle={detailProject?.category?.name || ''}
        size="xl"
      >
        {detailProject && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge status={detailProject.status} />
              <span className="text-slate-600">
                Lead: <strong>{detailProject.studentId?.name}</strong> (
                {detailProject.studentId?.email})
              </span>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-500">Abstract</h4>
              <p className="mt-1 text-slate-700">{detailProject.abstract}</p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-500">Description</h4>
              <p className="mt-1 whitespace-pre-line text-slate-700">
                {detailProject.description}
              </p>
            </div>
            {detailProject.files?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-500">
                  Deliverables
                </h4>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {detailProject.files.map((f) => (
                    <button
                      key={f._id}
                      type="button"
                      onClick={() => handleDownload(f)}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left hover:border-brand-300"
                    >
                      <span className="truncate font-medium">{f.originalName}</span>
                      <FiDownload className="h-4 w-4 text-brand-600" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
