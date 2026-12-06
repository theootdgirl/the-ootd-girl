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
      className="inline-flex size-11 shrink-0 items-center justify-center text-ink transition-colors hover:text-rose-deep"
    >
      <svg
        aria-hidden="true"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill={saved ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
      </svg>
    </button>
  );
}
