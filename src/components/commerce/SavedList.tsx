import { u } from '@/lib/paths';
import React, { useEffect, useState } from 'react';
import type { PublicItem } from '@/lib/catalog';
import { formatPaise } from '@/lib/money';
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

  if (!ready) return <p className="text-sm text-stone">Loading your saved pieces…</p>;
  if (!available)
    return (
      <p className="rounded-md bg-mulmul p-6 text-ink-soft">
        Saving isn't available in this browser (private mode or storage is blocked). Your looks are still a tap away on the home page.
      </p>
    );

  const byId = new Map(entries.map((e) => [e.item.id, e]));
  const saved = ids.map((id) => byId.get(id)).filter((e): e is Entry => Boolean(e));

  if (saved.length === 0)
    return (
      <div className="swatch-cloth px-6 py-14 text-center">
        <p className="font-display text-3xl">Nothing saved yet</p>
        <p className="mx-auto mt-2 max-w-sm text-ink-soft">
          Tap the heart on any piece to keep it here. Saved pieces stay on this device only.
        </p>
        <a href={u('/shop')} className="cta mt-6">
          Start shopping
        </a>
      </div>
    );

  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6" aria-live="polite">
      {saved.map(({ item, look }) => (
        <li key={item.id} className="flex flex-col">
          <a
            href={u(`/looks/${look.slug}#item-${item.id}`)}
            className="relative block aspect-[3/4] overflow-hidden rounded-[3px] bg-gulabi"
          >
            {item.images[0] && (
              <img
                src={item.images[0].src}
                srcSet={item.images[0].srcset}
                sizes="(min-width: 1024px) 22vw, 45vw"
                alt=""
                loading="lazy"
                className="absolute inset-0 size-full object-cover"
              />
            )}
          </a>
          <div className="mt-3 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-stone">
                {item.brand} · from {look.title}
              </p>
              <p className="mt-0.5 text-[0.95rem] leading-snug font-medium">{item.label}</p>
            </div>
            <SaveButton id={item.id} label={item.label} compact />
          </div>
          {item.pricePaise !== null && (
            <p className="mt-1.5 text-sm">
              <span className="tag tabular" style={{ '--tag-hole': 'var(--color-cloth)' } as React.CSSProperties}>
                {formatPaise(item.pricePaise)}
              </span>
            </p>
          )}
          {item.href ? (
            <a href={item.href} target="_blank" rel="sponsored noopener" className="cta cta-soft mt-3 min-h-10 text-sm">
              View on {item.merchant.name}
              <span className="sr-only">(opens retailer site in a new tab)</span>
            </a>
          ) : (
            <p className="mt-2 text-sm text-stone">Link not available right now.</p>
          )}
        </li>
      ))}
    </ul>
  );
}
