import { useState } from 'react';
import { useSaved } from './useSaved';

export function SaveButton({ id, label }: { id: string; label: string }) {
  const { ids, toggle } = useSaved();
  const [failed, setFailed] = useState(false);
  const saved = ids.includes(id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${label} from saved` : `Save ${label}`}
      title={failed ? 'Saving is unavailable in this browser' : undefined}
      onClick={() => setFailed(!toggle(id).ok)}
      className={`kicker inline-flex min-h-11 shrink-0 items-center gap-1.5 border px-3 transition-colors ${
        saved ? 'border-berry bg-berry text-cream' : 'border-line text-ink hover:border-berry hover:text-berry'
      }`}
    >
      <span aria-hidden="true" className="font-display text-base leading-none not-italic">
        {saved ? '✓' : '+'}
      </span>
      <span aria-hidden="true">{saved ? 'Saved' : 'Save'}</span>
    </button>
  );
}
