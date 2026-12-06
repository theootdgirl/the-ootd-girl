import { useRef, useState } from 'react';
import type { PublicItem, PublicLook } from '@/lib/catalog';
import { formatPaise } from '@/lib/money';
import { SaveButton } from './SaveButton';

const MATCH_LABEL: Record<PublicItem['match'], { text: string; className: string }> = {
  exact: { text: 'Exact item', className: 'text-sindoor' },
  similar: { text: 'Similar style', className: 'text-ink' },
  unverified: { text: 'Not yet verified', className: 'text-stone' },
};

const pad = (n: number) => String(n).padStart(2, '0');

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function ShopTheLook({ look }: { look: PublicLook }) {
  const [active, setActive] = useState<string | null>(null);
  const [showDots, setShowDots] = useState(true);
  const rows = useRef(new Map<string, HTMLLIElement>());

  const select = (id: string) => {
    setActive(id);
    const row = rows.current.get(id);
    if (row) {
      row.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
      row.focus({ preventScroll: true });
    }
  };

  return (
    <div className="grid md:grid-cols-12">
      <figure className="md:sticky md:top-16 md:col-span-7 md:self-start md:border-r md:border-ink lg:col-span-6">
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: `${look.image.width} / ${look.image.height}` }}>
          <img
            src={look.image.src}
            srcSet={look.image.srcset}
            sizes="(min-width: 1024px) 50vw, (min-width: 768px) 58vw, 100vw"
            width={look.image.width}
            height={look.image.height}
            alt={look.image.alt}
            fetchPriority="high"
            className="unveil absolute inset-0 size-full object-cover"
          />
          {showDots &&
            look.items.map((item) => {
              const on = active === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => select(item.id)}
                  aria-label={`Item ${item.number}: ${item.label}. Show in product list`}
                  aria-controls={`item-${item.id}`}
                  className="group absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                  style={{ left: `${item.hotspot.x * 100}%`, top: `${item.hotspot.y * 100}%` }}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute size-8 rounded-full border border-bone/90 transition-transform duration-500 motion-safe:animate-[ping_2.4s_cubic-bezier(0,0,0.2,1)_infinite] ${on ? 'opacity-0' : 'opacity-60'}`}
                  />
                  <span
                    aria-hidden="true"
                    className={`relative flex size-7 items-center justify-center rounded-full font-display text-[0.8rem] italic transition-[background-color,color,transform] duration-300 group-hover:scale-110 ${
                      on ? 'scale-110 bg-sindoor text-bone' : 'bg-bone text-ink'
                    }`}
                  >
                    {item.number}
                  </span>
                </button>
              );
            })}
        </div>
        <figcaption className="flex items-center justify-between gap-4 border-t border-ink px-4 py-2 md:px-0 md:pr-4 md:pl-4">
          <span className="kicker text-stone">
            Photo{' '}
            <a href={look.credit.url} className="ink-link" rel="noopener" target="_blank">
              {look.credit.name}
            </a>{' '}
            / Unsplash
          </span>
          <button
            type="button"
            className="kicker inline-flex min-h-11 items-center ink-link"
            aria-pressed={!showDots}
            onClick={() => setShowDots((v) => !v)}
          >
            {showDots ? 'Hide markers' : 'Show markers'}
          </button>
        </figcaption>
      </figure>

      <section aria-labelledby="pieces-heading" className="px-4 pt-10 md:col-span-5 md:px-10 md:pt-0 lg:col-span-6">
        <div className="flex items-baseline justify-between border-b border-ink pb-3">
          <h2 id="pieces-heading" className="text-4xl md:text-5xl">
            The <span className="italic">credits</span>
          </h2>
          <span className="kicker text-stone">{pad(look.items.length)} pieces</span>
        </div>
        <ol>
          {look.items.map((item) => {
            const match = MATCH_LABEL[item.match];
            const on = active === item.id;
            return (
              <li
                key={item.id}
                id={`item-${item.id}`}
                tabIndex={-1}
                ref={(el) => {
                  if (el) rows.current.set(item.id, el);
                  else rows.current.delete(item.id);
                }}
                className={`relative grid grid-cols-[3rem_1fr] gap-x-3 border-b border-rule py-6 outline-none transition-colors duration-500 focus-visible:bg-bone-deep md:grid-cols-[4rem_1fr] ${
                  on ? 'bg-bone-deep' : ''
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`font-display text-4xl leading-none italic md:text-5xl ${on ? 'text-sindoor' : 'text-ink'}`}
                >
                  {pad(item.number)}
                </span>
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="kicker text-stone">{item.brand}</p>
                      <h3 className="mt-1 text-2xl leading-tight md:text-3xl">{item.label}</h3>
                    </div>
                    <SaveButton id={item.id} label={item.label} />
                  </div>
                  <p className="kicker mt-3 flex flex-wrap gap-x-3">
                    <span className={match.className}>{match.text}</span>
                    <span className="text-stone">at {item.merchant.name}</span>
                  </p>
                  {item.href ? (
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                      <a href={item.href} target="_blank" rel="sponsored noopener" className="cta min-w-[14rem]">
                        View on {item.merchant.name}
                        <span className="cta-arrow" aria-hidden="true">
                          →
                        </span>
                        <span className="sr-only">(opens retailer site in a new tab)</span>
                      </a>
                      <span className="display-italic text-lg text-ink-soft">
                        {item.pricePaise !== null ? (
                          <>Demo price {formatPaise(item.pricePaise)}</>
                        ) : (
                          <>Check price on {item.merchant.name}</>
                        )}
                      </span>
                    </div>
                  ) : (
                    <p className="display-italic mt-4 text-lg text-stone">Link not available right now.</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
