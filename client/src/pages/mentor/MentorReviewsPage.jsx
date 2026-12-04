import { useCallback, useEffect, useState } from 'react';
import { FiClipboard, FiDownload } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { downloadProtectedFile, mentorApi } from '../../services/api';
import { validateReviewForm } from '../../utils/validators';
import { showError, showSuccess } from '../../utils/alerts';

export default function MentorReviewsPage() {
  const [projects, setProjects] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeProject, setActiveProject] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    reviewStatus: 'Approved',
    feedback: '',
    revisionComments: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [projRes, revRes] = await Promise.all([
        mentorApi.assignedProjects(),
        mentorApi.reviews(),
      ]);
      setProjects(projRes.projects || []);
      setReviews(revRes.reviews || []);
    } catch (err) {
      setError(err.message || 'Failed to load review queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openReviewModal = (project) => {
    setActiveProject(project);
    setReviewForm({
      reviewStatus: 'Approved',
      feedback: '',
      revisionComments: '',
    });
    setFormErrors({});
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    const validationErrors = validateReviewForm(reviewForm);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await mentorApi.submitFeedback(activeProject._id, reviewForm);
      setActiveProject(null);
      await showSuccess('Review Saved', res.message);
      loadData();
    } catch (err) {
      showError('Review Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownload = async (file) => {
    try {
      await downloadProtectedFile(file._id, file.originalName);
    } catch (err) {
      showError('Download Failed', err.message);
    }
  };

  const reviewable = projects.filter((p) =>
    ['Submitted', 'Under Review', 'Revision Requested'].includes(p.status)
  );

  return (
    <DashboardLayout
      title="Project Reviews & Feedback"
      subtitle="Approve submissions, request revisions, and inspect review history"
    >
      <ErrorMessage message={error} onRetry={loadData} />

      {loading ? (
        <LoadingSpinner message="Loading review queue..." />
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Assigned Projects Awaiting Review ({reviewable.length})
            </h2>
            {reviewable.length === 0 ? (
              <div className="card-surface mt-4 p-8 text-center text-sm text-slate-500">
                All assigned projects have already been reviewed.
              </div>
            ) : (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {reviewable.map((project) => (
                  <div key={project._id} className="card-surface p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold text-brand-600">
                          {project.category?.name}
                        </span>
                        <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                          {project.title}
                        </h3>
                      </div>
                      <StatusBadge status={project.status} />
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                      {project.abstract}
                    </p>
                    <p className="mt-3 text-xs text-slate-500">
                      Student: <strong>{project.studentId?.name}</strong> •{' '}
                      {project.files?.length || 0} file(s)
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openReviewModal(project)}
                        className="btn-primary py-2 text-xs"
                      >
                        <FiClipboard className="h-3.5 w-3.5" />
                        Submit Review
                      </button>
                      {project.files?.map((f) => (
                        <button
                          key={f._id}
                          type="button"
                          onClick={() => handleDownload(f)}
                          className="btn-secondary py-2 text-xs"
                        >
                          <FiDownload className="h-3.5 w-3.5" />
                          {f.originalName}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Submitted Review History ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <div className="card-surface mt-4 p-8 text-center text-sm text-slate-500">
                No reviews recorded yet.
              </div>
            ) : (
              <div className="card-surface mt-4 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-3">Project</th>
                        <th className="px-5 py-3">Decision</th>
                        <th className="px-5 py-3">Feedback</th>
                        <th className="px-5 py-3">Reviewed On</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reviews.map((rev) => (
                        <tr key={rev._id}>
                          <td className="px-5 py-3.5 font-semibold text-slate-900">
                            {rev.projectId?.title || 'Project'}
                          </td>
                          <td className="px-5 py-3.5">
                            <StatusBadge status={rev.reviewStatus} />
                          </td>
                          <td className="px-5 py-3.5 text-slate-600">{rev.feedback}</td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                            {new Date(rev.reviewedAt).toLocaleDateString()}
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

      <Modal
        isOpen={Boolean(activeProject)}
        onClose={() => setActiveProject(null)}
        title={`Review: ${activeProject?.title || ''}`}
        subtitle="Provide constructive feedback or request revisions before approving"
        size="lg"
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="input-label">Review Decision</label>
            <select
              value={reviewForm.reviewStatus}
              onChange={(e) =>
                setReviewForm((p) => ({ ...p, reviewStatus: e.target.value }))
              }
              className="input-field"
            >
              <option value="Approved">Approve Project (Ready for Evaluation)</option>
              <option value="Revision Requested">Request Revisions from Student</option>
              <option value="Rejected">Reject Project</option>
            </select>
            {formErrors.reviewStatus && (
              <p className="mt-1 text-xs text-rose-600">{formErrors.reviewStatus}</p>
            )}
          </div>

          <div>
            <label className="input-label">Review Feedback</label>
            <textarea
              rows={3}
              value={reviewForm.feedback}
              onChange={(e) =>
                setReviewForm((p) => ({ ...p, feedback: e.target.value }))
              }
              placeholder="Summarize technical strengths, architecture, and alignment..."
              className="input-field"
            />
            {formErrors.feedback && (
              <p className="mt-1 text-xs text-rose-600">{formErrors.feedback}</p>
            )}
          </div>

          {reviewForm.reviewStatus === 'Revision Requested' && (
            <div>
              <label className="input-label">Specific Revision Instructions</label>
              <textarea
                rows={3}
                value={reviewForm.revisionComments}
                onChange={(e) =>
                  setReviewForm((p) => ({ ...p, revisionComments: e.target.value }))
                }
                placeholder="List exact updates required before approval..."
                className="input-field"
              />
              {formErrors.revisionComments && (
                <p className="mt-1 text-xs text-rose-600">
                  {formErrors.revisionComments}
                </p>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setActiveProject(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Submitting...' : 'Save Review Decision'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
