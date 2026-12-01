/** Official Kafe Atsabe emblem (public/brand). Clipped to a circle so the artwork's white corners never show on cream. */
export function Logo({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/logo-512.webp"
      alt="Kafe Atsabe"
      width={size}
      height={size}
      draggable={false}
      className={`shrink-0 rounded-full ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
