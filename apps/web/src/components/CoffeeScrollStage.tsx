'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { FramesManifest, SceneContent } from '@kafe/shared';
import { useI18n, useT } from '@/lib/i18n';
import { Logo } from './Logo';
import { SceneLayer } from './SceneLayer';

interface Props {
  scenes: SceneContent[];
  manifest: FramesManifest;
  /** colour sampled from the video's edges — used for letterboxing + gradients so the footage melts into the page */
  backgroundColor: string;
  /** pinned scroll distance in vh (default 550) */
  heightVh: number;
}

/** Frames fetched before the intro is revealed; the rest stream in the background. */
const INITIAL_FRAMES = 25;
const BACKGROUND_CONCURRENCY = 6;
/** On portrait screens the 16:9 footage is zoomed to this share of its width instead of cropped to a sliver. */
const PORTRAIT_VISIBLE_WIDTH = 0.62;

const reducedQuery = '(prefers-reduced-motion: reduce)';
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(reducedQuery);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Visibility of a scene for a given overall progress (0–100 %). First scene starts opaque, last never fades out. */
function sceneVisual(pct: number, s: SceneContent, index: number, count: number) {
  const len = Math.max(1, s.endPercent - s.startPercent);
  const t = (pct - s.startPercent) / len;
  if (t < 0 || t > 1.0001) return { opacity: 0, y: 0 };
  const edge = 0.2;
  const fadeIn = index === 0 ? 1 : clamp01(t / edge);
  const fadeOut = index === count - 1 ? 1 : clamp01((1 - t) / edge);
  const opacity = Math.min(fadeIn, fadeOut);
  // drifts upward through its window: enters 28px low, leaves 28px high
  const y = index === count - 1 ? (1 - Math.min(1, t / edge)) * 28 : (0.5 - t) * 56;
  return { opacity, y };
}

export function CoffeeScrollStage(props: Props) {
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(reducedQuery).matches,
    () => false,
  );
  return reduced ? <StaticStage {...props} /> : <PinnedStage {...props} />;
}

/** prefers-reduced-motion (and "frames disabled"): a still poster followed by the scenes as plain sections. */
export function StaticStage({ scenes, manifest, backgroundColor }: Props) {
  const { locale } = useI18n();
  const poster = manifest.totalFrames
    ? `${manifest.desktop.dir}/frame_${String(Math.round(manifest.totalFrames * 0.08) + 1).padStart(manifest.pad, '0')}.webp`
    : null;
  return (
    <section aria-label="Kafe Atsabe" style={{ background: backgroundColor }}>
      {poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={poster} alt="" className="mx-auto max-h-[70vh] w-full object-contain pt-16" />
      )}
      {scenes.map((s) => (
        <SceneLayer key={s.sceneOrder} scene={s} locale={locale} mode="static" bg={backgroundColor} />
      ))}
    </section>
  );
}

function PinnedStage({ scenes, manifest, backgroundColor, heightVh }: Props) {
  const t = useT();
  const { locale } = useI18n();
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sceneEls = useRef<(HTMLDivElement | null)[]>([]);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const sectionEl = section.current;
    const canvasEl = canvas.current;
    const ctx = canvasEl?.getContext('2d', { alpha: false });
    if (!sectionEl || !canvasEl || !ctx || !manifest.totalFrames) return;

    gsap.registerPlugin(ScrollTrigger);

    const total = manifest.totalFrames;
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    const set = mobile ? manifest.mobile : manifest.desktop;
    const urlOf = (i: number) => `${set.dir}/frame_${String(i + 1).padStart(manifest.pad, '0')}.${manifest.extension}`;

    const images: (HTMLImageElement | undefined)[] = new Array(total);
    const requested = new Set<number>();
    let loadedCount = 0;
    let currentIndex = 0;
    let lastDrawn: HTMLImageElement | null = null;
    let lastKey = '';
    let cssW = 0;
    let cssH = 0;
    let disposed = false;

    const load = (i: number) =>
      new Promise<void>((resolve) => {
        if (images[i] || requested.has(i)) return resolve();
        requested.add(i);
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (disposed) return resolve();
          images[i] = img;
          loadedCount++;
          if (loadedCount <= INITIAL_FRAMES || loadedCount % 8 === 0) setLoaded(loadedCount);
          if (i === currentIndex) draw(currentIndex, true); // the exact frame just arrived — replace the stand-in
          resolve();
        };
        img.onerror = () => resolve();
        img.src = urlOf(i);
      });

    /** Nearest loaded frame at or before `idx` (so fast scrolling never shows a blank canvas). */
    const resolveFrame = (idx: number) => {
      for (let j = idx; j >= 0; j--) if (images[j]) return images[j]!;
      for (let j = idx + 1; j < total; j++) if (images[j]) return images[j]!;
      return undefined;
    };

    function draw(idx: number, force = false) {
      const img = resolveFrame(idx);
      if (!img) return;
      const key = `${idx}|${cssW}x${cssH}`;
      if (!force && img === lastDrawn && key === lastKey) return; // redraw only when something changed
      lastDrawn = img;
      lastKey = key;

      const w = canvasEl!.width;
      const h = canvasEl!.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const portrait = w / h < 1;
      const scale = portrait ? Math.max(w / (iw * PORTRAIT_VISIBLE_WIDTH), w / iw) : Math.max(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx!.fillStyle = backgroundColor;
      ctx!.fillRect(0, 0, w, h);
      ctx!.imageSmoothingQuality = 'high';
      const top = (h - dh) / 2;
      ctx!.drawImage(img, (w - dw) / 2, top, dw, dh);

      // Letterboxed (portrait): feather the footage's top/bottom edges into the page colour so no seam shows.
      if (dh < h - 1) {
        const fade = dh * 0.2;
        const clear = `${backgroundColor}00`;
        const g1 = ctx!.createLinearGradient(0, top - 1, 0, top + fade);
        g1.addColorStop(0, backgroundColor);
        g1.addColorStop(1, clear);
        ctx!.fillStyle = g1;
        ctx!.fillRect(0, top - 1, w, fade + 1);
        const bottom = top + dh;
        const g2 = ctx!.createLinearGradient(0, bottom + 1, 0, bottom - fade);
        g2.addColorStop(0, backgroundColor);
        g2.addColorStop(1, clear);
        ctx!.fillStyle = g2;
        ctx!.fillRect(0, bottom - fade, w, fade + 1);
      }
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = canvasEl!.clientWidth;
      cssH = canvasEl!.clientHeight;
      canvasEl!.width = Math.round(cssW * dpr);
      canvasEl!.height = Math.round(cssH * dpr);
      draw(currentIndex, true);
    }

    function applyScenes(progress: number) {
      const pct = progress * 100;
      sceneEls.current.forEach((el, i) => {
        if (!el) return;
        const { opacity, y } = sceneVisual(pct, scenes[i], i, scenes.length);
        el.style.opacity = String(opacity);
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
        el.style.visibility = opacity < 0.02 ? 'hidden' : 'visible';
      });
    }

    // ── progressive preload: first frames block the reveal, the rest stream in around the playhead ──
    const nextToLoad = () => {
      for (let j = currentIndex; j < total; j++) if (!requested.has(j)) return j;
      for (let j = 0; j < currentIndex; j++) if (!requested.has(j)) return j;
      return -1;
    };
    const streamRemaining = async () => {
      const worker = async () => {
        for (let i = nextToLoad(); i !== -1 && !disposed; i = nextToLoad()) {
          await load(i);
          // yield to the main thread between frames so scrolling stays smooth on low-end devices
          await new Promise<void>((r) => ((window as any).requestIdleCallback ? (window as any).requestIdleCallback(() => r(), { timeout: 200 }) : setTimeout(r, 16)));
        }
      };
      await Promise.all(Array.from({ length: BACKGROUND_CONCURRENCY }, worker));
    };

    resize();
    window.addEventListener('resize', resize);

    (async () => {
      await load(0);
      resize();
      await Promise.all(Array.from({ length: Math.min(INITIAL_FRAMES, total) }, (_, i) => load(i)));
      if (disposed) return;
      if (!images[0]) setFailed(true);
      setReady(true);
      applyScenes(0);
      streamRemaining();
    })();

    // ── scroll → progress → frame. `scrub: 0.6` smooths the playhead behind the wheel. ──
    const state = { progress: 0 };
    const tween = gsap.to(state, {
      progress: 1,
      ease: 'none',
      scrollTrigger: { trigger: sectionEl, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
      onUpdate: () => {
        const idx = Math.min(total - 1, Math.max(0, Math.round(state.progress * (total - 1))));
        if (idx !== currentIndex) {
          currentIndex = idx;
          draw(idx);
        }
        applyScenes(state.progress);
      },
    });

    return () => {
      disposed = true;
      window.removeEventListener('resize', resize);
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [manifest, scenes, backgroundColor]);

  const skip = () => {
    const el = section.current;
    if (!el) return;
    const target = el.offsetTop + el.offsetHeight;
    const lenis = (window as any).__lenis;
    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else window.scrollTo({ top: target, behavior: 'smooth' });
  };

  return (
    <section
      ref={section}
      aria-label="Kafe Atsabe"
      className="relative"
      style={{ height: `${heightVh}vh`, background: backgroundColor }}
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <canvas
          ref={canvas}
          aria-hidden
          className="absolute inset-0 h-full w-full"
          style={{ background: backgroundColor }}
        />

        {scenes.map((scene, i) => (
          <SceneLayer
            key={scene.sceneOrder}
            scene={scene}
            locale={locale}
            mode="stage"
            bg={backgroundColor}
            first={i === 0}
            setRef={(el) => {
              sceneEls.current[i] = el;
            }}
          />
        ))}

        {/* loader — also the no-JS first paint */}
        <div
          aria-hidden={ready}
          className={`absolute inset-0 z-30 flex flex-col items-center justify-center gap-6 transition-opacity duration-700 ${ready ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
          style={{ background: backgroundColor }}
        >
          <Logo size={96} className="shadow-[0_18px_40px_-18px_rgba(42,27,20,0.5)]" />
          <p className="font-display text-4xl font-semibold text-espresso">
            Kafe <span className="text-terracotta">Atsabe</span>
          </p>
          <div className="h-px w-40 overflow-hidden bg-espresso/15">
            <div
              className="h-full bg-terracotta transition-[width] duration-300"
              style={{ width: `${Math.min(100, (loaded / Math.min(INITIAL_FRAMES, manifest.totalFrames || 1)) * 100)}%` }}
            />
          </div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.25em] text-espresso/60">{t('scene.loading')}</p>
        </div>

        {ready && !failed && (
          <button
            type="button"
            onClick={skip}
            className="absolute bottom-5 right-5 z-20 rounded-full border border-espresso/25 bg-cream/70 px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-espresso backdrop-blur transition hover:border-espresso max-sm:hidden"
          >
            {t('scene.skip')} →
          </button>
        )}
      </div>
    </section>
  );
}
