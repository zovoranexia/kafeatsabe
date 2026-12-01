'use client';

import { useEffect, useState } from 'react';
import { getCafeStatus, type CafeStatus } from '@kafe/shared';
import { useT } from '@/lib/i18n';

/**
 * Live "Open now / Closed" badge, evaluated against Asia/Dili (Mon–Sun 06:00–22:00).
 * Rendered after mount only, so the server HTML never disagrees with the visitor's clock.
 */
export function OpenStatus({ compact = false, className = '' }: { compact?: boolean; className?: string }) {
  const t = useT();
  const [status, setStatus] = useState<CafeStatus | null>(null);

  useEffect(() => {
    const tick = () => setStatus(getCafeStatus(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  if (!status) return <span className={`inline-block h-6 ${compact ? 'w-20' : 'w-40'} ${className}`} aria-hidden />;

  const detail = status.open ? t('status.closesAt', { time: status.nextChange }) : t('status.opensAt', { time: status.nextChange });
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
        status.open ? 'border-emerald-700/30 bg-emerald-700/10 text-emerald-900' : 'border-terracotta/30 bg-terracotta/10 text-terracotta'
      } ${className}`}
    >
      <span className="relative flex h-2 w-2">
        {status.open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-600 opacity-60" />}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${status.open ? 'bg-emerald-600' : 'bg-terracotta'}`} />
      </span>
      {status.open ? t('status.open') : t('status.closed')}
      {!compact && <span className="font-medium opacity-70">· {detail}</span>}
    </span>
  );
}
