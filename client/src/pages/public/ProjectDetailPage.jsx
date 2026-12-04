import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiAward,
  FiCalendar,
  FiDownload,
  FiFileText,
  FiMapPin,
  FiUser,
  FiUsers,
} from 'react-icons/fi';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { downloadProtectedFile, projectApi } from '../../services/api';
import { EVALUATION_CRITERIA } from '../../utils/constants';
import { showError } from '../../utils/alerts';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await projectApi.getById(id);
      setProject(data.project);
    } catch (err) {
      setError(err.message || 'Could not load project details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const handleDownload = async (file) => {
    try {
      await downloadProtectedFile(file._id, file.originalName);
    } catch (err) {
      showError('Download Failed', err.message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-brand-600"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back to Showcase
        </Link>

        {loading ? (
          <LoadingSpinner message="Loading project details..." />
        ) : error ? (
          <div className="mt-6">
            <ErrorMessage message={error} onRetry={loadProject} />
          </div>
        ) : (
          project && (
            <div className="mt-6 space-y-6 animate-fade-in-up">
              <div className="card-surface p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                    {project.category?.name || 'General'}
                  </span>
                  <StatusBadge status={project.status} />
                  {project.isFeatured && (
                    <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-800">
                      Featured Project
                    </span>
                  )}
                </div>

                <h1 className="mt-4 font-display text-3xl font-extrabold text-slate-900">
                  {project.title}
                </h1>

                <div className="mt-4 flex flex-wrap gap-5 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <FiUser className="h-4 w-4 text-brand-600" />
                    Lead: <strong>{project.studentId?.name}</strong>
                  </span>
                  {project.team && (
                    <span className="inline-flex items-center gap-1.5">
                      <FiUsers className="h-4 w-4 text-brand-600" />
                      Team: <strong>{project.team.teamName}</strong> (
                      {project.team.members?.map((m) => m.name).join(', ')})
                    </span>
                  )}
                  {project.mentorId && (
                    <span className="inline-flex items-center gap-1.5">
                      Mentor: <strong>{project.mentorId.name}</strong>
                    </span>
                  )}
                </div>

                {project.technologyStack?.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.technologyStack.map((tech, idx) => (
                      <span
                        key={`${tech}-${idx}`}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-6 space-y-5 border-t border-slate-100 pt-6">
                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                      Abstract
                    </h2>
                    <p className="mt-2 leading-relaxed text-slate-700">{project.abstract}</p>
                  </div>

                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                      Project Description
                    </h2>
                    <p className="mt-2 whitespace-pre-line leading-relaxed text-slate-700">
                      {project.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {project.schedule && (
                  <div className="card-surface p-6">
                    <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                      <FiCalendar className="h-5 w-5 text-brand-600" />
                      Expo Exhibition Slot
                    </h3>
                    <dl className="mt-4 space-y-2 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-slate-500">Booth Number</dt>
                        <dd className="font-bold text-brand-700">
                          {project.schedule.boothNumber}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-500">Date</dt>
                        <dd className="font-medium text-slate-800">
                          {project.schedule.date}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-500">Time</dt>
                        <dd className="font-medium text-slate-800">
                          {project.schedule.time}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-500">Venue</dt>
                        <dd className="inline-flex items-center gap-1 font-medium text-slate-800">
                          <FiMapPin className="h-3.5 w-3.5 text-slate-400" />
                          {project.schedule.venue}
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}

                {project.evaluation && (
                  <div className="card-surface p-6">
                    <div className="flex items-center justify-between">
                      <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                        <FiAward className="h-5 w-5 text-violet-600" />
                        Evaluation Score
                      </h3>
                      <span className="rounded-xl bg-violet-50 px-3 py-1 text-base font-extrabold text-violet-700">
                        {project.evaluation.totalScore} / 100
                      </span>
                    </div>
                    <div className="mt-4 space-y-2 text-sm">
                      {EVALUATION_CRITERIA.map((c) => (
                        <div key={c.key} className="flex justify-between">
                          <span className="text-slate-600">{c.label}</span>
                          <span className="font-semibold text-slate-900">
                            {project.evaluation[c.key]} / {c.max}
                          </span>
                        </div>
                      ))}
                    </div>
                    {project.evaluation.remarks && (
                      <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                        <strong>Mentor Remarks:</strong> {project.evaluation.remarks}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {project.files?.length > 0 && (
                <div className="card-surface p-6">
                  <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                    <FiFileText className="h-5 w-5 text-brand-600" />
                    Project Deliverables
                  </h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {project.files.map((file) => (
                      <button
                        key={file._id}
                        type="button"
                        onClick={() => handleDownload(file)}
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm transition hover:border-brand-300 hover:bg-brand-50/40"
                      >
                        <span className="truncate font-medium text-slate-800">
                          {file.originalName}
                        </span>
                        <FiDownload className="h-4 w-4 flex-shrink-0 text-brand-600" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        )}
      </main>

      <Footer />
    </div>
  );
}
