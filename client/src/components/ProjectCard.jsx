import { Link } from 'react-router-dom';
import { FiArrowRight, FiAward, FiCalendar, FiMapPin, FiStar, FiUsers } from 'react-icons/fi';
import StatusBadge from './StatusBadge';

export default function ProjectCard({
  project,
  detailPath = null,
  showStatus = false,
  actions = null,
}) {
  const targetUrl = detailPath || `/projects/${project._id}`;
  const techList = Array.isArray(project.technologyStack)
    ? project.technologyStack
    : [];

  return (
    <article className="card-surface flex h-full flex-col justify-between p-5 hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
            {project.category?.name || 'General'}
          </span>
          <div className="flex items-center gap-1.5">
            {project.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 border border-amber-200">
                <FiStar className="h-3 w-3" />
                Featured
              </span>
            )}
            {showStatus && <StatusBadge status={project.status} />}
          </div>
        </div>

        <h3 className="mt-3 line-clamp-2 font-display text-lg font-bold text-slate-900">
          {project.title}
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {project.abstract}
        </p>

        {techList.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {techList.slice(0, 4).map((tech, idx) => (
              <span
                key={`${tech}-${idx}`}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
              >
                {tech}
              </span>
            ))}
            {techList.length > 4 && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                +{techList.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <FiUsers className="h-3.5 w-3.5 text-slate-400" />
            {project.team?.teamName || project.studentId?.name || 'Student Project'}
          </span>
          {project.evaluation && (
            <span className="inline-flex items-center gap-1 font-semibold text-violet-700">
              <FiAward className="h-3.5 w-3.5" />
              {project.evaluation.totalScore}/100
            </span>
          )}
        </div>

        {project.schedule && (
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <FiCalendar className="h-3.5 w-3.5 text-accent-600" />
              {project.schedule.date}
            </span>
            <span className="inline-flex items-center gap-1">
              <FiMapPin className="h-3.5 w-3.5 text-accent-600" />
              Booth {project.schedule.boothNumber}
            </span>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-2">
          <Link
            to={targetUrl}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition hover:text-brand-700"
          >
            View Details
            <FiArrowRight className="h-4 w-4" />
          </Link>
          {actions}
        </div>
      </div>
    </article>
  );
}
