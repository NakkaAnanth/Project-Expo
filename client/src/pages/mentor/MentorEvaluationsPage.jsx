import { useCallback, useEffect, useState } from 'react';
import { FiAward, FiEdit } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import EvaluationForm from '../../components/EvaluationForm';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { mentorApi } from '../../services/api';
import { showSuccess } from '../../utils/alerts';

export default function MentorEvaluationsPage() {
  const [projects, setProjects] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [projRes, evalRes] = await Promise.all([
        mentorApi.assignedProjects(),
        mentorApi.evaluations(),
      ]);
      setProjects(projRes.projects || []);
      setEvaluations(evalRes.evaluations || []);
    } catch (err) {
      setError(err.message || 'Failed to load evaluations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveEvaluation = async (payload) => {
    setSaving(true);
    setModalError('');
    try {
      const res = await mentorApi.evaluateProject(selectedProject._id, payload);
      setSelectedProject(null);
      await showSuccess('Evaluation Saved', res.message);
      loadData();
    } catch (err) {
      setModalError(err.message || 'Failed to save evaluation.');
    } finally {
      setSaving(false);
    }
  };

  const evaluatableProjects = projects.filter((p) =>
    ['Approved', 'Evaluated', 'Published'].includes(p.status)
  );

  return (
    <DashboardLayout
      title="Project Evaluations"
      subtitle="Grade approved projects across the 100-mark Expo rubric"
    >
      <ErrorMessage message={error} onRetry={loadData} />

      {loading ? (
        <LoadingSpinner message="Loading approved projects and evaluations..." />
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Approved Projects Ready for Grading ({evaluatableProjects.length})
            </h2>
            {evaluatableProjects.length === 0 ? (
              <div className="card-surface mt-4 p-8 text-center text-sm text-slate-500">
                Approve assigned projects in the Reviews tab first to unlock grading.
              </div>
            ) : (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {evaluatableProjects.map((project) => (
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
                    <p className="mt-2 text-xs text-slate-500">
                      Student: <strong>{project.studentId?.name}</strong>
                    </p>
                    <div className="mt-4 flex items-center justify-between">
                      {project.evaluation ? (
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
                          <FiAward className="h-3.5 w-3.5" />
                          Scored: {project.evaluation.totalScore}/100
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-amber-700">
                          Not yet scored
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setModalError('');
                          setSelectedProject(project);
                        }}
                        className="btn-primary py-2 text-xs"
                      >
                        <FiEdit className="h-3.5 w-3.5" />
                        {project.evaluation ? 'Update Marks' : 'Evaluate Project'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Recorded Evaluations ({evaluations.length})
            </h2>
            {evaluations.length === 0 ? (
              <div className="card-surface mt-4 p-8 text-center text-sm text-slate-500">
                No evaluations recorded yet.
              </div>
            ) : (
              <div className="card-surface mt-4 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Project</th>
                        <th className="px-4 py-3">Innovation (20)</th>
                        <th className="px-4 py-3">Tech (25)</th>
                        <th className="px-4 py-3">Problem (20)</th>
                        <th className="px-4 py-3">Present (20)</th>
                        <th className="px-4 py-3">Docs (15)</th>
                        <th className="px-4 py-3">Total (100)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {evaluations.map((ev) => (
                        <tr key={ev._id}>
                          <td className="px-4 py-3 font-semibold text-slate-900">
                            {ev.projectId?.title || 'Project'}
                          </td>
                          <td className="px-4 py-3">{ev.innovation}</td>
                          <td className="px-4 py-3">{ev.technicalImplementation}</td>
                          <td className="px-4 py-3">{ev.problemSolving}</td>
                          <td className="px-4 py-3">{ev.presentation}</td>
                          <td className="px-4 py-3">{ev.documentation}</td>
                          <td className="px-4 py-3 font-extrabold text-violet-700">
                            {ev.totalScore} / 100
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
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={`Evaluate: ${selectedProject?.title || ''}`}
        subtitle="Score each rubric dimension within its maximum marks"
        size="lg"
      >
        {selectedProject && (
          <EvaluationForm
            initialEvaluation={selectedProject.evaluation}
            onSubmit={handleSaveEvaluation}
            loading={saving}
            serverError={modalError}
          />
        )}
      </Modal>
    </DashboardLayout>
  );
}
