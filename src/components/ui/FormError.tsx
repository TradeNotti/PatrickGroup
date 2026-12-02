export function FormError({ show, message = 'Could not save — check the fields and try again.' }: { show: boolean; message?: string }) {
  if (!show) return null;
  return <div style={{ fontSize: 12, color: 'var(--color-accent)', marginBottom: 10 }}>{message}</div>;
}
