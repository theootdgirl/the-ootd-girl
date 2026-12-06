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
    <button
      type="button"
      onClick={share}
      className="inline-flex min-h-11 items-center gap-2 border border-line px-3 text-xs font-semibold hover:border-ink"
    >
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" />
      </svg>
      <span aria-live="polite">{status === 'copied' ? 'Link copied' : status === 'failed' ? 'Copy failed' : 'Share look'}</span>
    </button>
  );
}
