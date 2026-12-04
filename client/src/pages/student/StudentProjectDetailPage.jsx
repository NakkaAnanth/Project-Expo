import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiAward,
  FiCalendar,
  FiDownload,
  FiEdit3,
  FiMessageSquare,
  FiUser,
  FiUsers,
} from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import ProjectForm from '../../components/ProjectForm';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import {
  categoryApi,
  downloadProtectedFile,
  projectApi,
  teamApi,
} from '../../services/api';
import { EVALUATION_CRITERIA } from '../../utils/constants';
import { showConfirm, showError, showSuccess } from '../../utils/alerts';

export default function StudentProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [categories, setCategories] = useState([]);
  const [teams, setTeams] = useState([]);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [projRes, catRes, teamRes] = await Promise.all([
        projectApi.getById(id),
        categoryApi.list(),
        teamApi.listMine(),
      ]);
      setProject(projRes.project);
      setCategories(catRes.categories || []);
      setTeams(teamRes.teams || []);
    } catch (err) {
      setError(err.message || 'Failed to load project.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUpdate = async (formData, submitNow) => {
    setSaving(true);
    setFormError('');
    try {
      const res = await projectApi.update(id, formData, true);
      setProject(res.project);
      setEditing(false);
      await showSuccess(
        submitNow ? 'Resubmitted!' : 'Saved!',
        res.message
      );
    } catch (err) {
      setFormError(err.message || 'Failed to update project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async (file) => {
    try {
      await downloadProtectedFile(file._id, file.originalName);
    } catch (err) {
      showError('Download Failed', err.message);
    }
  };

  const handleDeleteFile = async (file) => {
    const confirmed = await showConfirm({
      title: 'Remove File?',
      text: `Remove "${file.originalName}" from this project?`,
      confirmText: 'Remove',
      danger: true,
    });
    if (!confirmed) return;

    try {
      await projectApi.deleteFile(project._id, file._id);
      showSuccess('File Removed', 'Attachment deleted.');
      loadData();
    } catch (err) {
      showError('Delete Failed', err.message);
    }
  };

  const canEdit =
    project && ['Draft', 'Submitted', 'Revision Requested'].includes(project.status);

  return (
    <DashboardLayout
      title="Project Details"
      subtitle="Inspect mentor reviews, rubric scores, schedule, and deliverables"
      actions={
        <Link to="/student/projects" className="btn-secondary py-2 text-xs sm:text-sm">
          <FiArrowLeft className="h-4 w-4" />
          Back to My Projects
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner message="Loading project..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={loadData} />
      ) : (
        project && (
          <div className="space-y-6">
            {project.status === 'Revision Requested' && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <FiAlertTriangle className="mt-0.5 h-5 w-5 text-amber-600" />
                    <div>
                      <h2 className="font-display text-base font-bold text-amber-900">
                        Revision Instructions from Mentor
                      </h2>
                      <p className="mt-1 text-sm text-amber-800">
                        {project.reviews?.[0]?.revisionComments ||
                          project.reviews?.[0]?.feedback ||
                          'Please review feedback below and resubmit updated files.'}
                      </p>
                    </div>
                  </div>
                  {!editing && (
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
                    >
                      Edit &amp; Resubmit
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="card-surface p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                      {project.category?.name}
                    </span>
                    <StatusBadge status={project.status} />
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-900">
                    {project.title}
                  </h2>
                </div>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setEditing((prev) => !prev)}
                    className="btn-secondary"
                  >
                    <FiEdit3 className="h-4 w-4" />
                    {editing ? 'Cancel Edit' : 'Edit Project'}
                  </button>
                )}
              </div>

              {editing ? (
                <div className="mt-6 border-t border-slate-100 pt-6">
                  <ProjectForm
                    initialValues={project}
                    categories={categories}
                    teams={teams}
                    existingFiles={project.files || []}
                    onDownloadFile={handleDownload}
                    onDeleteFile={handleDeleteFile}
                    onSubmit={handleUpdate}
                    loading={saving}
                    serverError={formError}
                    submitLabel={
                      project.status === 'Revision Requested'
                        ? 'Update & Resubmit for Review'
                        : 'Save & Submit'
                    }
                    allowDraft={project.status === 'Draft'}
                  />
                </div>
              ) : (
                <div className="mt-6 space-y-5">
                  <div className="flex flex-wrap gap-5 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <FiUser className="h-4 w-4 text-brand-600" />
                      Assigned Mentor:{' '}
                      <strong>{project.mentorId?.name || 'Pending Assignment'}</strong>
                    </span>
                    {project.team && (
                      <span className="inline-flex items-center gap-1.5">
                        <FiUsers className="h-4 w-4 text-brand-600" />
                        Team: <strong>{project.team.teamName}</strong>
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Abstract
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      {project.abstract}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Technical Description
                    </h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                      {project.description}
                    </p>
                  </div>

                  {project.files?.length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Uploaded Deliverables
                      </h3>
                      <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                        {project.files.map((file) => (
                          <button
                            key={file._id}
                            type="button"
                            onClick={() => handleDownload(file)}
                            className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm transition hover:border-brand-300"
                          >
                            <span className="truncate font-medium text-slate-800">
                              {file.originalName}
                            </span>
                            <FiDownload className="h-4 w-4 text-brand-600" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="card-surface p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                  <FiMessageSquare className="h-5 w-5 text-brand-600" />
                  Mentor Review History
                </h3>
                {!project.reviews || project.reviews.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    No mentor reviews submitted yet.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {project.reviews.map((rev) => (
                      <div
                        key={rev._id}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900">
                            {rev.mentorId?.name || 'Mentor'}
                          </span>
                          <StatusBadge status={rev.reviewStatus} />
                        </div>
                        <p className="mt-2 text-slate-700">{rev.feedback}</p>
                        {rev.revisionComments && (
                          <p className="mt-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900">
                            <strong>Revision Notes:</strong> {rev.revisionComments}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <div className="card-surface p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                      <FiAward className="h-5 w-5 text-violet-600" />
                      Evaluation Score
                    </h3>
                    {project.evaluation && (
                      <span className="rounded-xl bg-violet-50 px-3 py-1 text-base font-extrabold text-violet-700">
                        {project.evaluation.totalScore} / 100
                      </span>
                    )}
                  </div>
                  {!project.evaluation ? (
                    <p className="mt-4 text-sm text-slate-500">
                      Evaluation marks will appear here once your approved project is graded.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-2 text-sm">
                      {EVALUATION_CRITERIA.map((c) => (
                        <div key={c.key} className="flex justify-between">
                          <span className="text-slate-600">{c.label}</span>
                          <span className="font-semibold text-slate-900">
                            {project.evaluation[c.key]} / {c.max}
                          </span>
                        </div>
                      ))}
                      {project.evaluation.remarks && (
                        <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                          <strong>Remarks:</strong> {project.evaluation.remarks}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {project.schedule && (
                  <div className="card-surface p-6">
                    <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                      <FiCalendar className="h-5 w-5 text-accent-600" />
                      Expo Schedule &amp; Booth
                    </h3>
                    <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-500">Booth Number</p>
                        <p className="font-bold text-brand-700">
                          {project.schedule.boothNumber}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Date &amp; Time</p>
                        <p className="font-medium text-slate-800">
                          {project.schedule.date} ({project.schedule.time})
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs text-slate-500">Venue</p>
                        <p className="font-medium text-slate-800">
                          {project.schedule.venue}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      )}
    </DashboardLayout>
  );
}
