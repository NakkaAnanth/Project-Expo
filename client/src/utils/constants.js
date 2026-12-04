export const PROJECT_STATUSES = [
  'Draft',
  'Submitted',
  'Under Review',
  'Revision Requested',
  'Approved',
  'Evaluated',
  'Published',
  'Rejected',
];

export const STATUS_STYLES = {
  Draft: 'bg-slate-100 text-slate-700 border-slate-200',
  Submitted: 'bg-sky-50 text-sky-700 border-sky-200',
  'Under Review': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Revision Requested': 'bg-amber-50 text-amber-800 border-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Evaluated: 'bg-violet-50 text-violet-700 border-violet-200',
  Published: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const EVALUATION_CRITERIA = [
  {
    key: 'innovation',
    label: 'Innovation & Originality',
    max: 20,
    description: 'Novelty of idea, creativity, and unique value proposition.',
  },
  {
    key: 'technicalImplementation',
    label: 'Technical Implementation',
    max: 25,
    description: 'Architecture quality, code execution, and engineering depth.',
  },
  {
    key: 'problemSolving',
    label: 'Problem Solving & Impact',
    max: 20,
    description: 'Real-world relevance and effectiveness of the solution.',
  },
  {
    key: 'presentation',
    label: 'Presentation & Demo',
    max: 20,
    description: 'Clarity of demonstration, communication, and visual quality.',
  },
  {
    key: 'documentation',
    label: 'Documentation & Report',
    max: 15,
    description: 'Completeness of technical docs, abstract, and system diagrams.',
  },
];

export const ALLOWED_FILE_EXTENSIONS = [
  '.pdf',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
  '.zip',
  '.png',
  '.jpg',
  '.jpeg',
];

export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
