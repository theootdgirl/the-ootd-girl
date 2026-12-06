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

const pad = (n: number) => String(n).padStart(2, '0');

export default function SavedList({ entries }: { entries: Entry[] }) {
  const { ids } = useSaved();
  const [ready, setReady] = useState(false);
  const [available, setAvailable] = useState(true);
  useEffect(() => {
    setAvailable(storageAvailable());
    setReady(true);
  }, []);

  if (!ready) return <p className="kicker text-stone">Loading your saved pieces…</p>;
  if (!available)
    return (
      <p className="display-italic text-xl text-ink-soft">
        Saving isn't available in this browser (private mode or storage is blocked). Your looks are still a tap away on the home page.
      </p>
    );

  const byId = new Map(entries.map((e) => [e.item.id, e]));
  const saved = ids.map((id) => byId.get(id)).filter((e): e is Entry => Boolean(e));

  if (saved.length === 0)
    return (
      <div className="border-t border-line pt-10">
        <p className="text-5xl leading-none md:text-7xl">
          Nothing <span className="italic">yet.</span>
        </p>
        <p className="mt-4 max-w-md text-ink-soft">
          Tap “+ Save” next to any piece to keep it here. Saved pieces stay on this device only.
        </p>
        <a href={u('/')} className="cta mt-8">
          Browse the looks{' '}
          <span className="cta-arrow" aria-hidden="true">
            →
          </span>
        </a>
      </div>
    );

  return (
    <ol className="border-t border-line" aria-live="polite">
      {saved.map(({ item, look }, i) => (
        <li
          key={item.id}
          className="grid grid-cols-[3rem_1fr_auto] items-start gap-x-3 border-b border-rule py-6 md:grid-cols-[4rem_1fr_auto]"
        >
          <span aria-hidden="true" className="font-display text-4xl leading-none text-berry italic">
            {pad(i + 1)}
          </span>
          <div className="min-w-0">
            <p className="kicker text-stone">{item.brand}</p>
            <p className="mt-1 font-display text-2xl leading-tight md:text-3xl">{item.label}</p>
            <p className="kicker mt-2 text-stone">
              From{' '}
              <a className="ink-link text-ink" href={u(`/looks/${look.slug}`)}>
                {look.title}
              </a>{' '}
              · {look.code}
            </p>
            {item.href ? (
              <a href={item.href} target="_blank" rel="sponsored noopener" className="cta mt-4">
                View on {item.merchant.name}
                <span className="cta-arrow" aria-hidden="true">
                  →
                </span>
                <span className="sr-only">(opens retailer site in a new tab)</span>
              </a>
            ) : (
              <p className="display-italic mt-4 text-lg text-stone">Link not available right now.</p>
            )}
          </div>
          <SaveButton id={item.id} label={item.label} />
        </li>
      ))}
    </ol>
  );
}
