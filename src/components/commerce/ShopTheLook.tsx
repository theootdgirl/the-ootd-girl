import { useRef, useState, type ReactNode } from 'react';
import type { PublicItem, PublicLook } from '@/lib/catalog';
import { formatPaise } from '@/lib/money';
import { SaveButton } from './SaveButton';

const MATCH_LABEL: Record<PublicItem['match'], string> = {
  exact: 'Exact item',
  similar: 'Similar style',
  unverified: 'Not yet verified',
};

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Photo with numbered markers on one side, the shoppable pieces on the other. */
export default function ShopTheLook({ look, children }: { look: PublicLook; children?: ReactNode }) {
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
    <div className="grid gap-8 md:grid-cols-12 md:gap-10">
      <figure className="md:sticky md:top-24 md:col-span-6 md:self-start lg:col-span-5">
        <div
          className="relative w-full overflow-hidden rounded-2xl bg-petal"
          style={{ aspectRatio: `${look.image.width} / ${look.image.height}` }}
        >
          <img
            src={look.image.src}
            srcSet={look.image.srcset}
            sizes="(min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw"
            width={look.image.width}
            height={look.image.height}
            alt={look.image.alt}
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover"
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
                    className={`absolute size-8 rounded-full border-2 border-cream/90 motion-safe:animate-[ping_2.4s_cubic-bezier(0,0,0.2,1)_infinite] ${on ? 'opacity-0' : 'opacity-70'}`}
                  />
                  <span
                    aria-hidden="true"
                    className={`relative flex size-7 items-center justify-center rounded-full text-xs font-bold shadow-sm transition-[background-color,color,transform] duration-300 group-hover:scale-110 ${
                      on ? 'scale-110 bg-berry text-cream' : 'bg-cream text-berry'
                    }`}
                  >
                    {item.number}
                  </span>
                </button>
              );
            })}
        </div>
        <figcaption className="mt-2 flex items-center justify-between gap-4 text-xs text-stone">
          <span>
            <a href={look.instagram} className="underline underline-offset-2" rel="noopener" target="_blank">
              See this post on Instagram
            </a>
            {look.aiGenerated && ' · AI-assisted image'}
          </span>
          <button
            type="button"
            className="inline-flex min-h-11 items-center font-medium text-berry underline-offset-2 hover:underline"
            aria-pressed={!showDots}
            onClick={() => setShowDots((v) => !v)}
          >
            {showDots ? 'Hide markers' : 'Show markers'}
          </button>
        </figcaption>
      </figure>

      <div className="md:col-span-6 lg:col-span-7">
        {children}
        <section aria-labelledby="pieces-heading" className="mt-8">
          <div className="flex items-baseline justify-between">
            <h2 id="pieces-heading" className="text-3xl">
              Shop this look
            </h2>
            <span className="text-sm text-stone">{look.items.length} pieces</span>
          </div>
          <p className="mt-1 text-sm text-ink-soft">Tap a number on the photo to jump to that piece.</p>
          <ol className="mt-5 space-y-3">
            {look.items.map((item) => {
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
                  className={`grid grid-cols-[104px_1fr] gap-4 rounded-2xl border p-3 outline-none transition-colors duration-500 focus-visible:border-berry sm:grid-cols-[136px_1fr] ${
                    on ? 'border-berry bg-petal' : 'border-rule bg-cream'
                  }`}
                >
                  <div className="relative">
                    <ul
                      className="flex snap-x snap-mandatory gap-1 overflow-x-auto rounded-xl [scrollbar-width:none]"
                      aria-label={`${item.label} photos`}
                      tabIndex={0}
                    >
                      {item.images.map((img, n) => (
                        <li key={img.src} className="aspect-[3/4] w-full shrink-0 snap-start overflow-hidden rounded-xl bg-petal">
                          <img
                            src={img.src}
                            srcSet={img.srcset}
                            sizes="240px"
                            alt={n === 0 ? `${item.label} by ${item.brand}` : `${item.label}, photo ${n + 1} of ${item.images.length}`}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover"
                          />
                        </li>
                      ))}
                    </ul>
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 left-1.5 flex size-6 items-center justify-center rounded-full bg-cream text-xs font-bold text-berry"
                    >
                      {item.number}
                    </span>
                    {item.images.length > 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute right-1.5 bottom-1.5 rounded-full bg-cream/90 px-1.5 text-[0.65rem] font-semibold text-ink"
                      >
                        {item.images.length} photos ›
                      </span>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs text-stone">
                          {item.brand} · {item.merchant.name}
                        </p>
                        <h3 className="mt-0.5 font-sans text-base leading-snug font-medium tracking-normal">{item.label}</h3>
                      </div>
                      <SaveButton id={item.id} label={item.label} compact />
                    </div>
                    <p className="mt-1 text-sm">
                      {item.href ? (
                        item.pricePaise !== null ? (
                          <>
                            <span className="font-semibold text-berry">
                              {formatPaise(item.pricePaise)} on {item.merchant.name}
                            </span>
                            {item.wasPaise !== null && (
                              <>
                                {' '}
                                <s className="font-normal text-stone">
                                  <span className="sr-only">was </span>
                                  {formatPaise(item.wasPaise)}
                                </s>{' '}
                                <span className="rounded-full bg-berry px-2 py-0.5 text-[0.7rem] font-semibold text-cream">
                                  Price dropped
                                </span>
                              </>
                            )}
                            {item.inStock === false && (
                              <span className="ml-1 rounded-full bg-ink/80 px-2 py-0.5 text-[0.7rem] font-semibold text-cream">
                                Out of stock
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-ink-soft">Check price on {item.merchant.name}</span>
                        )
                      ) : (
                        <span className="text-stone">Link not available right now.</span>
                      )}
                      <span className="text-stone"> · {MATCH_LABEL[item.match]}</span>
                    </p>
                    {item.href && (
                      <a href={item.href} target="_blank" rel="sponsored noopener" className="cta mt-3 self-start text-sm">
                        View on {item.merchant.name}
                        <span aria-hidden="true">→</span>
                        <span className="sr-only">(opens retailer site in a new tab)</span>
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
