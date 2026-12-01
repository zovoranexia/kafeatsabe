import { LOCALE_MAP, type Locale } from '@kafe/shared';

/** Crisp SVG flag from /public/flags (flag-icons, MIT). Never an emoji — those render as "GB"/"TL" on Windows. */
export function Flag({ locale, className = '' }: { locale: Locale; className?: string }) {
  const { flag, name } = LOCALE_MAP[locale];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/flags/${flag}.svg`}
      alt=""
      aria-hidden="true"
      width={24}
      height={18}
      title={name}
      draggable={false}
      className={`inline-block h-[15px] w-5 shrink-0 rounded-[3px] object-cover shadow-[0_0_0_1px_rgba(42,27,20,0.18)] ${className}`}
    />
  );
}
