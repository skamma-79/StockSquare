
function LoadingSpinner({ label = 'Loading...', fullPage = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center gap-3 text-sm text-[#AAB8BC] ${
        fullPage ? 'min-h-[60vh]' : 'min-h-[180px] w-full'
      }`}
    >
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#365563] border-t-[#00DF72]" />
      <span>{label}</span>
    </div>
  );
}

export default LoadingSpinner;
