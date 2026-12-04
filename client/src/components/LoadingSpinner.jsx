export default function LoadingSpinner({ size = 'md', message = '' }) {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-[3px]',
    lg: 'h-12 w-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-6">
      <div
        className={`${sizes[size] || sizes.md} animate-spin rounded-full border-brand-200 border-t-brand-600`}
        role="status"
        aria-label="Loading"
      />
      {message && <p className="text-sm font-medium text-slate-600">{message}</p>}
    </div>
  );
}
