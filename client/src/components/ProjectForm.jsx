import { useEffect, useState } from 'react';
import { validateProjectForm } from '../utils/validators';
import FileUpload from './FileUpload';
import ErrorMessage from './ErrorMessage';

export default function ProjectForm({
  initialValues = null,
  categories = [],
  teams = [],
  existingFiles = [],
  onDownloadFile = null,
  onDeleteFile = null,
  onSubmit,
  loading = false,
  serverError = '',
  submitLabel = 'Submit for Review',
  allowDraft = true,
}) {
  const [form, setForm] = useState({
    title: '',
    abstract: '',
    description: '',
    category: '',
    technologyStack: '',
    team: '',
  });
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialValues) {
      setForm({
        title: initialValues.title || '',
        abstract: initialValues.abstract || '',
        description: initialValues.description || '',
        category: initialValues.category?._id || initialValues.category || '',
        technologyStack: Array.isArray(initialValues.technologyStack)
          ? initialValues.technologyStack.join(', ')
          : initialValues.technologyStack || '',
        team: initialValues.team?._id || initialValues.team || '',
      });
    }
  }, [initialValues]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const triggerSubmit = (submitNow) => {
    const validationErrors = validateProjectForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    if (fileError) return;

    const formData = new FormData();
    formData.append('title', form.title.trim());
    formData.append('abstract', form.abstract.trim());
    formData.append('description', form.description.trim());
    formData.append('category', form.category);
    formData.append('technologyStack', form.technologyStack);
    if (form.team) {
      formData.append('team', form.team);
    }
    formData.append('submitNow', String(submitNow));
    if (submitNow) {
      formData.append('resubmit', 'true');
    }
    files.forEach((file) => {
      formData.append('files', file);
    });

    onSubmit(formData, submitNow);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        triggerSubmit(true);
      }}
      className="space-y-5"
      noValidate
    >
      <ErrorMessage message={serverError} />

      <div>
        <label htmlFor="proj-title" className="input-label">
          Project Title
        </label>
        <input
          id="proj-title"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g., Smart Campus Energy Optimization Platform"
          className="input-field"
        />
        {errors.title && (
          <p className="mt-1 text-xs font-medium text-rose-600">{errors.title}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="proj-category" className="input-label">
            Project Category
          </label>
          <select
            id="proj-category"
            name="category"
            value={form.category}
            onChange={handleChange}
            className="input-field"
          >
            <option value="">Select category...</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.category}</p>
          )}
        </div>

        <div>
          <label htmlFor="proj-team" className="input-label">
            Team (Optional)
          </label>
          <select
            id="proj-team"
            name="team"
            value={form.team}
            onChange={handleChange}
            className="input-field"
          >
            <option value="">Individual Project</option>
            {teams.map((t) => (
              <option key={t._id} value={t._id}>
                {t.teamName} ({t.members?.length || 1} members)
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="proj-tech" className="input-label">
          Technology Stack
          <span className="ml-1 text-xs font-normal text-slate-500">
            (comma-separated, e.g., React, Node.js, MongoDB, TensorFlow)
          </span>
        </label>
        <input
          id="proj-tech"
          name="technologyStack"
          value={form.technologyStack}
          onChange={handleChange}
          placeholder="React, Express, MongoDB Atlas, Tailwind CSS"
          className="input-field"
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="proj-abstract" className="input-label">
            Abstract
          </label>
          <span className="text-xs text-slate-400">{form.abstract.length}/1500</span>
        </div>
        <textarea
          id="proj-abstract"
          name="abstract"
          rows={3}
          value={form.abstract}
          onChange={handleChange}
          placeholder="Concise summary of problem statement, approach, and key outcomes (min 20 chars)..."
          className="input-field"
        />
        {errors.abstract && (
          <p className="mt-1 text-xs font-medium text-rose-600">{errors.abstract}</p>
        )}
      </div>

      <div>
        <label htmlFor="proj-description" className="input-label">
          Detailed Technical Description
        </label>
        <textarea
          id="proj-description"
          name="description"
          rows={5}
          value={form.description}
          onChange={handleChange}
          placeholder="Explain architecture, modules, implementation details, and real-world impact..."
          className="input-field"
        />
        {errors.description && (
          <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>
        )}
      </div>

      <FileUpload
        selectedFiles={files}
        onSelectFiles={setFiles}
        existingFiles={existingFiles}
        onDownloadExisting={onDownloadFile}
        onDeleteExisting={onDeleteFile}
        error={fileError}
        onError={setFileError}
      />

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
        {allowDraft && (
          <button
            type="button"
            disabled={loading}
            onClick={() => triggerSubmit(false)}
            className="btn-secondary"
          >
            Save as Draft
          </button>
        )}
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
