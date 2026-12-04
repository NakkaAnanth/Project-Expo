import { FiAlertCircle, FiRefreshCw } from 'react-icons/fi';

export default function ErrorMessage({ message, details = null, onRetry = null }) {
  if (!message) return null;

  return (
    <div className="animate-fade-in rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
      <div className="flex items-start gap-3">
        <FiAlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-rose-600" />
        <div className="flex-1 text-sm">
          <p className="font-semibold">{message}</p>
          {Array.isArray(details) && details.length > 0 && (
            <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs text-rose-700">
              {details.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <FiRefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
