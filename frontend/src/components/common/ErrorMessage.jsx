
import { AlertCircle, RefreshCw } from 'lucide-react';

function ErrorMessage({
  message = 'Something went wrong.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertCircle size={20} className="mt-0.5 shrink-0 text-red-400" />
        <div>
          <p className="text-sm font-semibold text-red-300">
            Unable to load data
          </p>
          <p className="mt-1 text-sm text-red-200/80">{message}</p>
        </div>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-400/30 px-3 py-2 text-sm font-semibold text-red-200 hover:bg-red-500/10"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
