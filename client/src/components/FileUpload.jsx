import { FiDownload, FiFile, FiTrash2, FiUploadCloud } from 'react-icons/fi';
import { ALLOWED_FILE_EXTENSIONS, MAX_FILE_SIZE_MB } from '../utils/constants';
import { validateFiles } from '../utils/validators';

export default function FileUpload({
  selectedFiles = [],
  onSelectFiles,
  existingFiles = [],
  onDownloadExisting = null,
  onDeleteExisting = null,
  error = '',
  onError = null,
}) {
  const handleFileChange = (e) => {
    const picked = Array.from(e.target.files || []);
    const validationErrors = validateFiles(picked);
    if (validationErrors.length > 0) {
      if (onError) onError(validationErrors.join(' '));
      e.target.value = '';
      return;
    }
    if (onError) onError('');
    onSelectFiles(picked);
  };

  const removeSelected = (index) => {
    onSelectFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const formatSize = (bytes) => {
    if (!bytes) return '0 KB';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-3">
      <label className="input-label">
        Project Deliverables & Documents
        <span className="ml-1 text-xs font-normal text-slate-500">
          (Max 5 files, {MAX_FILE_SIZE_MB} MB each: {ALLOWED_FILE_EXTENSIONS.join(', ')})
        </span>
      </label>

      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-6 text-center transition hover:border-brand-400 hover:bg-brand-50/30">
        <FiUploadCloud className="h-8 w-8 text-brand-600" />
        <span className="mt-2 text-sm font-semibold text-slate-700">
          Click to choose project files
        </span>
        <span className="mt-1 text-xs text-slate-500">
          Upload PDF reports, slides, zip archives, or screenshots
        </span>
        <input
          type="file"
          multiple
          accept={ALLOWED_FILE_EXTENSIONS.join(',')}
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Ready to upload ({selectedFiles.length})
          </p>
          {selectedFiles.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50/50 px-3 py-2 text-xs"
            >
              <div className="flex items-center gap-2 truncate">
                <FiFile className="h-4 w-4 flex-shrink-0 text-brand-600" />
                <span className="truncate font-medium text-slate-800">{file.name}</span>
                <span className="text-slate-500">({formatSize(file.size)})</span>
              </div>
              <button
                type="button"
                onClick={() => removeSelected(index)}
                className="rounded-lg p-1 text-rose-600 hover:bg-rose-100"
                aria-label={`Remove ${file.name}`}
              >
                <FiTrash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {existingFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Uploaded Files ({existingFiles.length})
          </p>
          {existingFiles.map((file) => (
            <div
              key={file._id}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              <div className="flex items-center gap-2 truncate">
                <FiFile className="h-4 w-4 flex-shrink-0 text-slate-500" />
                <span className="truncate font-medium text-slate-800">
                  {file.originalName}
                </span>
                <span className="text-slate-400">({formatSize(file.fileSize)})</span>
              </div>
              <div className="flex items-center gap-1">
                {onDownloadExisting && (
                  <button
                    type="button"
                    onClick={() => onDownloadExisting(file)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium text-brand-600 hover:bg-brand-50"
                  >
                    <FiDownload className="h-3.5 w-3.5" />
                    Download
                  </button>
                )}
                {onDeleteExisting && (
                  <button
                    type="button"
                    onClick={() => onDeleteExisting(file)}
                    className="rounded-lg p-1 text-rose-600 hover:bg-rose-50"
                    aria-label={`Delete ${file.originalName}`}
                  >
                    <FiTrash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
