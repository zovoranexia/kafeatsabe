import Link from 'next/link';
import type { Locale, SceneContent } from '@kafe/shared';

interface Props {
  scene: SceneContent;
  locale: Locale;
  /** `stage`: absolutely positioned and animated by the scroll engine. `static`: normal flow (reduced motion / no frames). */
  mode: 'stage' | 'static';
  bg: string;
  first?: boolean;
  /** forwarded so the scroll engine can animate opacity / transform directly (no React re-render per frame) */
  setRef?: (el: HTMLDivElement | null) => void;
}

const display = 'font-display font-semibold uppercase leading-[0.92] tracking-[-0.01em] text-espresso';

function Eyebrow({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <p className={`eyebrow ${className}`}>{children}</p>;
}

/** Text block over a soft gradient so copy stays legible when it crosses the footage. */
function Panel({ bg, side, children, className = '' }: { bg: string; side: 'left' | 'right' | 'center'; children: React.ReactNode; className?: string }) {
  const dir = side === 'left' ? 'to right' : side === 'right' ? 'to left' : 'to top';
  return (
    <div className={`relative ${className}`}>
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-8 -inset-y-10 -z-10 max-md:-inset-x-5"
        style={{ background: `linear-gradient(${dir}, ${bg}f0 0%, ${bg}cc 55%, ${bg}00 100%)` }}
      />
      {children}
    </div>
  );
}

export function SceneLayer({ scene, locale, mode, bg, first, setRef }: Props) {
  const stage = mode === 'stage';
  const wrap = stage
    ? 'pointer-events-none absolute inset-0 flex will-change-[opacity,transform] pt-20 pb-8 px-5 sm:px-8 md:px-[6vw]'
    : 'relative flex min-h-[80vh] px-5 py-24 sm:px-8 md:px-[6vw]';
  const cta = (href: string) => `/${locale}${href === '/' ? '' : href}`;

  const refProps = { ref: setRef, 'data-scene': scene.sceneOrder, style: stage && !first ? { opacity: 0 } : undefined };

  // 1 — split headline flanking the hero bean
  if (scene.alignment === 'split') {
    return (
      <div {...refProps} className={`${wrap} flex-col items-center justify-between`}>
        <div className="flex w-full flex-col items-center gap-3 text-center">
          <Eyebrow>{scene.eyebrow}</Eyebrow>
          <h1 className="flex w-full flex-col items-center justify-between gap-0 md:mt-[22vh] md:flex-row md:items-center">
            {/* sized so each half stays clear of the bean in the middle of the frame */}
            <span className={`${display} text-[clamp(2.4rem,12vw,4.6rem)] md:text-[clamp(2.4rem,6.2vw,7rem)]`}>{scene.titleLeft}</span>
            <span className={`${display} text-[clamp(2.4rem,12vw,4.6rem)] text-terracotta md:text-[clamp(2.4rem,6.2vw,7rem)]`}>{scene.titleRight}</span>
          </h1>
        </div>
        <div className="flex flex-col items-center gap-5 text-center">
          <p className="max-w-md text-sm leading-relaxed text-espresso-soft sm:text-base">{scene.subtitle}</p>
          {scene.scrollCue && (
            <p className="flex flex-col items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.25em] text-espresso/70">
              {scene.scrollCue}
              <span aria-hidden className="relative block h-9 w-px overflow-hidden bg-espresso/20">
                <span className="absolute inset-x-0 top-0 h-3 animate-[cue_1.8s_ease-in-out_infinite] bg-terracotta" />
              </span>
            </p>
          )}
        </div>
        <style>{`@keyframes cue{0%{transform:translateY(-100%)}100%{transform:translateY(300%)}}`}</style>
      </div>
    );
  }

  // 2 / 3 — copy column left or right of the pour
  if (scene.alignment === 'left' || scene.alignment === 'right') {
    const right = scene.alignment === 'right';
    return (
      <div {...refProps} className={`${wrap} items-end md:items-center ${right ? 'justify-end' : 'justify-start'}`}>
        <Panel bg={bg} side={right ? 'right' : 'left'} className={`w-full max-w-md ${right ? 'md:text-right' : ''}`}>
          <Eyebrow>{scene.eyebrow}</Eyebrow>
          <h2 className={`${display} mt-3 text-[clamp(2.1rem,4.6vw,4.4rem)]`}>{scene.title}</h2>
          <p className="mt-4 text-sm leading-relaxed text-espresso-soft sm:text-[0.95rem]">{scene.body}</p>
          {scene.metadata && (
            <p className="mt-5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold">{scene.metadata}</p>
          )}
          {scene.cards && (
            <ul className={`mt-6 grid gap-2.5 text-left max-md:hidden`}>
              {scene.cards.map((c) => (
                <li key={c.label} className="rounded-2xl border border-espresso/12 bg-white/45 px-4 py-3 backdrop-blur-sm">
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.24em] text-terracotta">{c.label}</p>
                  <p className="mt-0.5 font-display text-xl font-semibold leading-tight text-espresso">{c.value}</p>
                  <p className="mt-0.5 text-xs leading-snug text-espresso-soft">{c.detail}</p>
                </li>
              ))}
            </ul>
          )}
          {scene.cards && (
            <ul className="mt-4 space-y-1.5 text-left md:hidden">
              {scene.cards.map((c) => (
                <li key={c.label} className="flex items-baseline gap-3 text-[0.78rem] leading-tight">
                  <span className="w-[4.6rem] shrink-0 text-[0.6rem] font-bold uppercase tracking-widest text-terracotta">{c.label}</span>
                  <span className="font-medium text-espresso">{c.value}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    );
  }

  // 4 — closing call to action
  return (
    <div {...refProps} className={`${wrap} items-end justify-center`}>
      <Panel bg={bg} side="center" className="pointer-events-auto flex w-full max-w-3xl flex-col items-center text-center" >
        <Eyebrow>{scene.eyebrow}</Eyebrow>
        {/* compact on purpose: the latte-art cup in the final frames stays visible above this block */}
        <h2 className={`${display} mt-2 text-[clamp(1.9rem,3.7vw,3.5rem)]`}>{scene.title}</h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-espresso-soft">{scene.subtitle}</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {scene.primaryCta && (
            <Link href={cta(scene.primaryCta.href)} className="btn btn-primary">{scene.primaryCta.label}</Link>
          )}
          {scene.secondaryCta && (
            <Link href={cta(scene.secondaryCta.href)} className="btn btn-ghost">{scene.secondaryCta.label}</Link>
          )}
        </div>
        {scene.infoBar && <p className="mt-6 text-[0.7rem] font-medium tracking-wide text-espresso/65">{scene.infoBar}</p>}
      </Panel>
    </div>
  );
}
