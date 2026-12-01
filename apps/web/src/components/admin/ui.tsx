'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { LOCALES, type Locale, type LocalizedText } from '@kafe/shared';
import { Flag } from '@/components/Flag';
import { ApiError, useAdmin } from '@/lib/admin/auth';

// ───────────── data loading ─────────────
export function useApiData<T>(path: string | null, deps: unknown[] = []) {
  const { api, status } = useAdmin();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!path || status !== 'authed') return;
    let alive = true;
    setLoading(true);
    api<T>(path)
      .then((d) => alive && (setData(d), setError(null)))
      .catch((e: ApiError) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, status, tick, ...deps]);

  return { data, error, loading, reload: useCallback(() => setTick((n) => n + 1), []), setData };
}

// ───────────── toasts ─────────────
interface Toast {
  id: number;
  kind: 'ok' | 'error';
  text: string;
}
const ToastCtx = createContext<(kind: Toast['kind'], text: string) => void>(() => undefined);
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((kind: Toast['kind'], text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 7000 : 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,24rem)] flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${t.kind === 'error' ? 'bg-red-700 text-white' : 'bg-espresso text-cream'}`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/** Run an async action, toasting success/failure. Returns true on success. */
export function useAction() {
  const toast = useToast();
  return useCallback(
    async (fn: () => Promise<unknown>, success?: string) => {
      try {
        await fn();
        if (success) toast('ok', success);
        return true;
      } catch (e) {
        toast('error', (e as Error).message || 'Something went wrong');
        return false;
      }
    },
    [toast],
  );
}

// ───────────── primitives ─────────────
const btn = 'inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50';
export function Button({
  variant = 'primary',
  className = '',
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' }) {
  const v = {
    primary: 'bg-espresso text-cream hover:bg-terracotta',
    ghost: 'border border-espresso/20 text-espresso hover:bg-espresso/5',
    danger: 'bg-red-700 text-white hover:bg-red-800',
  }[variant];
  return <button type="button" {...p} className={`${btn} ${v} ${className}`} />;
}

export const inputCls =
  'w-full rounded-lg border border-espresso/20 bg-white px-3 py-2 text-sm text-espresso outline-none transition placeholder:text-espresso/35 focus:border-terracotta focus:ring-2 focus:ring-terracotta/15 disabled:bg-espresso/5';

export function Input(p: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...p} className={`${inputCls} ${p.className ?? ''}`} />;
}
export function Textarea(p: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...p} className={`${inputCls} resize-y ${p.className ?? ''}`} />;
}
export function Select(p: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...p} className={`${inputCls} ${p.className ?? ''}`} />;
}

export function Field({ label, hint, children, required }: { label: string; hint?: string; children: ReactNode; required?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-espresso/75">
        {label}
        {required && <span className="text-terracotta"> *</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[0.7rem] text-espresso/50">{hint}</span>}
    </label>
  );
}

export function Card({ title, actions, children, className = '' }: { title?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-espresso/12 bg-white/70 ${className}`}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-espresso/10 px-5 py-3.5">
          {title && <h2 className="text-sm font-bold text-espresso">{title}</h2>}
          {actions}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold text-espresso">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-espresso/60">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'green' | 'red' | 'amber' | 'blue' }) {
  const t = {
    neutral: 'bg-espresso/8 text-espresso/70',
    green: 'bg-emerald-600/12 text-emerald-800',
    red: 'bg-red-600/12 text-red-800',
    amber: 'bg-amber-500/15 text-amber-800',
    blue: 'bg-sky-600/12 text-sky-800',
  }[tone];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-wide ${t}`}>{children}</span>;
}

export function Modal({ open, title, onClose, children, wide }: { open: boolean; title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-espresso/45 p-4 backdrop-blur-[2px] sm:p-8" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className={`my-auto w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} rounded-2xl bg-cream shadow-2xl`}
      >
        <header className="flex items-center justify-between border-b border-espresso/10 px-6 py-4">
          <h2 className="font-display text-2xl font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full text-xl text-espresso/60 hover:bg-espresso/10">
            ×
          </button>
        </header>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function useConfirm() {
  const [state, setState] = useState<{ text: string; resolve: (v: boolean) => void } | null>(null);
  const confirm = useCallback((text: string) => new Promise<boolean>((resolve) => setState({ text, resolve })), []);
  const dialog = (
    <Modal open={!!state} title="Please confirm" onClose={() => (state?.resolve(false), setState(null))}>
      <p className="text-sm text-espresso/80">{state?.text}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={() => (state?.resolve(false), setState(null))}>Cancel</Button>
        <Button variant="danger" onClick={() => (state?.resolve(true), setState(null))}>Confirm</Button>
      </div>
    </Modal>
  );
  return { confirm, dialog };
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-espresso/20 p-8 text-center text-sm text-espresso/55">{children}</p>;
}

export function Spinner() {
  return <p className="p-6 text-sm text-espresso/50">Loading…</p>;
}

export function ErrorNote({ message }: { message: string }) {
  return <p role="alert" className="rounded-lg bg-red-600/10 p-3 text-sm font-medium text-red-800">{message}</p>;
}

// ───────────── 13-language editor ─────────────
/**
 * Tabbed editor for a LocalizedText map. Each tab shows an SVG flag and a dot when that language has text.
 * English is required; other languages fall back to it on the public site.
 */
export function LocalizedInput({
  value,
  onChange,
  multiline,
  required,
  label,
}: {
  value: LocalizedText | undefined;
  onChange: (v: LocalizedText) => void;
  multiline?: boolean;
  required?: boolean;
  label: string;
}) {
  const [active, setActive] = useState<Locale>('en');
  const map = useMemo(() => value ?? {}, [value]);
  const set = (text: string) => onChange({ ...map, [active]: text });
  const meta = LOCALES.find((l) => l.code === active)!;
  return (
    <div>
      <span className="mb-1 block text-xs font-semibold text-espresso/75">
        {label}
        {required && <span className="text-terracotta"> *</span>}
      </span>
      <div className="flex flex-wrap gap-1 rounded-t-lg border border-b-0 border-espresso/20 bg-espresso/[0.03] p-1.5">
        {LOCALES.map((l) => {
          const filled = !!map[l.code]?.trim();
          return (
            <button
              key={l.code}
              type="button"
              onClick={() => setActive(l.code)}
              title={`${l.name} — ${filled ? 'translated' : 'falls back to English'}`}
              aria-pressed={active === l.code}
              className={`relative flex items-center gap-1.5 rounded-md px-2 py-1 text-[0.68rem] font-bold transition ${active === l.code ? 'bg-espresso text-cream' : 'text-espresso/70 hover:bg-espresso/10'}`}
            >
              <Flag locale={l.code} />
              {l.short}
              <span className={`h-1.5 w-1.5 rounded-full ${filled ? 'bg-emerald-500' : 'bg-espresso/20'}`} />
            </button>
          );
        })}
      </div>
      {multiline ? (
        <Textarea lang={meta.bcp47} value={map[active] ?? ''} onChange={(e) => set(e.target.value)} className="!rounded-t-none" rows={4} placeholder={active === 'en' ? '' : (map.en ?? '')} />
      ) : (
        <Input lang={meta.bcp47} value={map[active] ?? ''} onChange={(e) => set(e.target.value)} className="!rounded-t-none" placeholder={active === 'en' ? '' : (map.en ?? '')} />
      )}
    </div>
  );
}

// ───────────── small table ─────────────
export function Table({ head, children }: { head: ReactNode[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-espresso/12 bg-white/70">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="border-b border-espresso/10 bg-espresso/[0.03] text-[0.68rem] uppercase tracking-wider text-espresso/55">
          <tr>
            {head.map((h, i) => (
              <th key={i} className="px-4 py-3 font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-espresso/8">{children}</tbody>
      </table>
    </div>
  );
}
export const Td = ({ children, className = '', title }: { children?: ReactNode; className?: string; title?: string }) => (
  <td title={title} className={`px-4 py-3 align-middle ${className}`}>
    {children}
  </td>
);
