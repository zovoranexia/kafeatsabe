#!/usr/bin/env node
/**
 * Convert assets/coffee-master.mp4 into optimised WebP image sequences + a manifest.
 *
 *   apps/web/public/frames/desktop/frame_0001.webp …  (1440px wide, q80)
 *   apps/web/public/frames/mobile/frame_0001.webp  …  (720px wide,  q72)
 *   apps/web/public/frames/frames-manifest.json        (totalFrames + detected corner colour)
 *
 * Uses a system `ffmpeg` if present, otherwise the bundled `ffmpeg-static` binary.
 *
 * Usage: node scripts/extract-frames.mjs [--input assets/coffee-master.mp4] [--target 200]
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};

const input = resolve(root, arg('input', 'assets/coffee-master.mp4'));
const targetFrames = Number(arg('target', 200)); // within the requested ~180–220 range
const outRoot = join(root, 'apps/web/public/frames');
const profiles = [
  { name: 'desktop', width: 1440, quality: 80 },
  { name: 'mobile', width: 720, quality: 72 },
];

function findFfmpeg() {
  const probe = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
  if (probe.status === 0) return 'ffmpeg';
  try {
    const require = createRequire(import.meta.url);
    const bundled = require('ffmpeg-static');
    if (bundled && existsSync(bundled)) return bundled;
  } catch {
    /* fall through */
  }
  console.error('ffmpeg not found. Install ffmpeg or run `npm install` so ffmpeg-static is available.');
  process.exit(1);
}

const ffmpeg = findFfmpeg();
if (!existsSync(input)) {
  console.error(`Input video not found: ${input}`);
  process.exit(1);
}

/** Parse duration / fps / size from `ffmpeg -i` (ffmpeg-static ships no ffprobe). */
function probeVideo() {
  const r = spawnSync(ffmpeg, ['-i', input], { encoding: 'utf8' });
  const text = `${r.stderr}${r.stdout}`;
  const dur = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(text);
  const size = /Stream #.*Video:.*?,\s*(\d{2,5})x(\d{2,5})/.exec(text);
  const fps = /(\d+(?:\.\d+)?)\s*fps/.exec(text);
  if (!dur || !size) throw new Error('Could not probe video:\n' + text);
  return {
    seconds: Number(dur[1]) * 3600 + Number(dur[2]) * 60 + Number(dur[3]),
    width: Number(size[1]),
    height: Number(size[2]),
    fps: fps ? Number(fps[1]) : 30,
  };
}

function run(cmdArgs) {
  const r = spawnSync(ffmpeg, cmdArgs, { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) {
    console.error(r.stderr);
    process.exit(r.status ?? 1);
  }
  return r;
}

/** Sample the four corners + edge midpoints of the first frame and return the median colour as hex. */
function detectEdgeColor() {
  const S = 32;
  const r = spawnSync(
    ffmpeg,
    ['-v', 'error', '-i', input, '-frames:v', '1', '-vf', `scale=${S}:${S}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
    { maxBuffer: 1 << 24 },
  );
  if (r.status !== 0) return '#F4EDE3';
  const buf = r.stdout;
  const px = (x, y) => [0, 1, 2].map((c) => buf[(y * S + x) * 3 + c]);
  const pts = [[0, 0], [S - 1, 0], [0, S - 1], [S - 1, S - 1], [S >> 1, 0], [S >> 1, S - 1], [0, S >> 1], [S - 1, S >> 1]];
  const samples = pts.map(([x, y]) => px(x, y));
  const median = (i) => samples.map((s) => s[i]).sort((a, b) => a - b)[samples.length >> 1];
  return '#' + [median(0), median(1), median(2)].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
}

const info = probeVideo();
const totalSourceFrames = Math.max(1, Math.round(info.seconds * info.fps));
const extractFps = Math.min(info.fps, targetFrames / info.seconds);
console.log(`Source: ${info.width}x${info.height} @ ${info.fps}fps, ${info.seconds.toFixed(2)}s (~${totalSourceFrames} frames)`);
console.log(`Extracting at ${extractFps.toFixed(3)} fps → ~${Math.round(extractFps * info.seconds)} frames`);

let counts = {};
let dims = {};
for (const p of profiles) {
  const dir = join(outRoot, p.name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  console.log(`\n→ ${p.name}: ${p.width}px, quality ${p.quality}`);
  run([
    '-v', 'error', '-y', '-i', input,
    '-vf', `fps=${extractFps},scale='min(${p.width},iw)':-2:flags=lanczos`,
    '-c:v', 'libwebp', '-quality', String(p.quality), '-compression_level', '6', '-preset', 'picture',
    '-start_number', '1',
    join(dir, 'frame_%04d.webp'),
  ]);
  const files = readdirSync(dir).filter((f) => f.endsWith('.webp'));
  counts[p.name] = files.length;
  const bytes = files.reduce((a, f) => a + statSync(join(dir, f)).size, 0);
  // never upscale: a 1280px source stays 1280px even for the 1440px "desktop" profile
  const w = Math.min(p.width, info.width);
  dims[p.name] = { width: w, height: Math.round((info.height * w) / info.width / 2) * 2 };
  console.log(`  ${files.length} frames, ${(bytes / 1048576).toFixed(1)} MB total`);
}

if (counts.desktop !== counts.mobile) {
  console.error(`Frame count mismatch: ${JSON.stringify(counts)}`);
  process.exit(1);
}

const manifest = {
  totalFrames: counts.desktop,
  desktop: { ...dims.desktop, dir: '/frames/desktop' },
  mobile: { ...dims.mobile, dir: '/frames/mobile' },
  backgroundColor: detectEdgeColor(),
  fps: Number(extractFps.toFixed(3)),
  extension: 'webp',
  pad: 4,
};
writeFileSync(join(outRoot, 'frames-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`\nWrote frames-manifest.json (totalFrames=${manifest.totalFrames}, background=${manifest.backgroundColor})`);
