import { useState } from 'react';

export default function ShareButton({ title }: { title: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const share = async () => {
    const url = window.location.href.split('#')[0] ?? window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setStatus('copied');
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') setStatus('failed');
    }
    window.setTimeout(() => setStatus('idle'), 2500);
  };

  return (
    <button type="button" onClick={share} className="kicker ink-link inline-flex min-h-11 items-center gap-2 text-ink">
      <span aria-hidden="true" className="font-display text-base leading-none">
        ↗
      </span>
      <span aria-live="polite">{status === 'copied' ? 'Link copied' : status === 'failed' ? 'Copy failed' : 'Share look'}</span>
    </button>
  );
}
