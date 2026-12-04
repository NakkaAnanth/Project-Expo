import StatusBadge from './StatusBadge';

export default function ProjectTable({
  projects = [],
  emptyMessage = 'No projects found.',
  renderActions = null,
  showStudent = true,
  showMentor = true,
}) {
  if (!projects || projects.length === 0) {
    return (
      <div className="card-surface p-8 text-center text-sm text-slate-500">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="card-surface overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Project</th>
              <th className="px-5 py-3.5">Category</th>
              {showStudent && <th className="px-5 py-3.5">Student / Team</th>}
              {showMentor && <th className="px-5 py-3.5">Mentor</th>}
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Score</th>
              {renderActions && <th className="px-5 py-3.5 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {projects.map((project) => (
              <tr key={project._id} className="transition hover:bg-slate-50/80">
                <td className="px-5 py-4">
                  <p className="font-semibold text-slate-900">{project.title}</p>
                  <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-slate-500">
                    {project.abstract}
                  </p>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                  {project.category?.name || 'General'}
                </td>
                {showStudent && (
                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="font-medium text-slate-800">
                      {project.studentId?.name || 'N/A'}
                    </p>
                    {project.team?.teamName && (
                      <p className="text-xs text-slate-500">{project.team.teamName}</p>
                    )}
                  </td>
                )}
                {showMentor && (
                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {project.mentorId?.name || (
                      <span className="text-xs italic text-slate-400">Unassigned</span>
                    )}
                  </td>
                )}
                <td className="whitespace-nowrap px-5 py-4">
                  <StatusBadge status={project.status} />
                </td>
                <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-700">
                  {project.evaluation ? `${project.evaluation.totalScore}/100` : '—'}
                </td>
                {renderActions && (
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      {renderActions(project)}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
