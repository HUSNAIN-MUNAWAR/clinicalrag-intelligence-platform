export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <p className="status status-muted" role="status" aria-live="polite">
      {label}
    </p>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <p className="status status-error" role="alert">
      {message}
    </p>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <p className="status status-muted">{message}</p>;
}
