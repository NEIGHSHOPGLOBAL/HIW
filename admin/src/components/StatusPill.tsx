export default function StatusPill({ value }: { value: string | null | undefined }) {
  if (!value) return <span className="status queued"><i />—</span>;
  return (
    <span className={`status ${value}`}>
      <i />
      {value.replace(/_/g, ' ')}
    </span>
  );
}
