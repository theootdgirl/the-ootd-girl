import { u } from '@/lib/paths';
import { useEffect, useState } from 'react';
import type { PublicItem } from '@/lib/catalog';
import { storageAvailable } from '@/lib/saved';
import { SaveButton } from './SaveButton';
import { useSaved } from './useSaved';

interface Entry {
  item: PublicItem;
  look: { slug: string; title: string; code: string };
}

export default function SavedList({ entries }: { entries: Entry[] }) {
  const { ids } = useSaved();
  const [ready, setReady] = useState(false);
  const [available, setAvailable] = useState(true);
  useEffect(() => {
    setAvailable(storageAvailable());
    setReady(true);
  }, []);

  if (!ready) return <p className="text-sm text-ink-soft">Loading your saved pieces…</p>;
  if (!available)
    return (
      <p className="text-sm text-ink-soft">
        Saving isn't available in this browser (private mode or storage is blocked). Your looks are still a tap away on the home page.
      </p>
    );

  const byId = new Map(entries.map((e) => [e.item.id, e]));
  const saved = ids.map((id) => byId.get(id)).filter((e): e is Entry => Boolean(e));

  if (saved.length === 0)
    return (
      <div className="border border-dashed border-line px-6 py-12 text-center">
        <p className="font-serif text-2xl">Nothing saved yet</p>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">
          Tap the heart next to any piece to keep it here. Saved pieces stay on this device only.
        </p>
        <a href={u('/')} className="btn btn-ghost mt-6">
          Browse looks
        </a>
      </div>
    );

  return (
    <ul className="divide-y divide-line border-y border-line" aria-live="polite">
      {saved.map(({ item, look }) => (
        <li key={item.id} className="flex items-start gap-4 py-5">
          <div className="min-w-0 flex-1">
            <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-ink-soft uppercase">{item.brand}</p>
            <p className="mt-0.5 font-medium">{item.label}</p>
            <p className="mt-1 text-xs text-ink-soft">
              From{' '}
              <a className="underline underline-offset-2" href={u(`/looks/${look.slug}`)}>
                {look.title}
              </a>{' '}
              · {look.code}
            </p>
            {item.href ? (
              <a href={item.href} target="_blank" rel="sponsored noopener" className="btn btn-primary mt-3">
                View on {item.merchant.name}
                <span className="sr-only">(opens retailer site in a new tab)</span>
              </a>
            ) : (
              <p className="mt-3 text-sm text-ink-soft">Link not available right now.</p>
            )}
          </div>
          <SaveButton id={item.id} label={item.label} />
        </li>
      ))}
    </ul>
  );
}
