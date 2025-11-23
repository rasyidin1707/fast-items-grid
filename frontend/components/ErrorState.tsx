'use client';

type Props = {
  title?: string;
  message?: string;
  onRetry?: () => void;
};

export function ErrorState({ title = "Something went wrong", message, onRetry }: Props) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 space-y-2">
      <div className="text-sm uppercase tracking-[0.1em] font-semibold">{title}</div>
      {message && <p className="text-sm text-red-700">{message}</p>}
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center text-sm font-semibold text-red-800 underline underline-offset-4"
        >
          Retry
        </button>
      )}
    </div>
  );
}
