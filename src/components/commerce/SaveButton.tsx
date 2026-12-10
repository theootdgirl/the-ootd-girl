import { useState } from 'react';
import { useSaved } from './useSaved';

const Heart = ({ filled }: { filled: boolean }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="size-[18px]"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <path d="M12 20s-7-4.4-9-9.2C1.6 7.3 4 4 7.2 4c2 0 3.6 1.2 4.8 3 1.2-1.8 2.8-3 4.8-3C20 4 22.4 7.3 21 10.8 19 15.6 12 20 12 20z" />
  </svg>
);

export function SaveButton({ id, label, compact = false }: { id: string; label: string; compact?: boolean }) {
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
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border-[1.5px] text-sm font-medium transition-colors ${
        compact ? 'size-11' : 'min-h-11 px-3'
      } ${saved ? 'border-madder bg-madder text-mulmul' : 'border-seam bg-mulmul text-madder hover:border-madder'}`}
    >
      <Heart filled={saved} />
      {!compact && <span aria-hidden="true">{saved ? 'Saved' : 'Save'}</span>}
    </button>
  );
}
