import { Braces } from 'lucide-react';

export default function JsonBlock({ label, value }: { label: string; value: unknown }) {
  if (value === null || value === undefined) return null;
  return (
    <details className="json-block">
      <summary><Braces size={13} /> {label}</summary>
      <pre>{JSON.stringify(value, null, 2)}</pre>
    </details>
  );
}
