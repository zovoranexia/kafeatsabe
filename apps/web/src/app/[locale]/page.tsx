import { CoffeeScrollStage, StaticStage } from '@/components/CoffeeScrollStage';
import { FeaturedMenu, PartnerCta, Pillars, Story, VisitCard } from '@/components/sections';
import { getMenu, getStageConfig } from '@/lib/content';
import { getPageContext } from '@/lib/server-i18n';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const { locale, boot, t } = await getPageContext(raw);
  const [stage, menu] = await Promise.all([getStageConfig(boot.site.frames), getMenu(locale)]);
  const primary = boot.locations.find((l) => l.isPrimary) ?? boot.locations[0];
  const props = { scenes: boot.scenes, manifest: stage.manifest, backgroundColor: stage.backgroundColor, heightVh: stage.heightVh };

  return (
    <>
      {stage.enabled ? <CoffeeScrollStage {...props} /> : <StaticStage {...props} />}
      <Story t={t} />
      <Pillars t={t} />
      <FeaturedMenu menu={menu} locale={locale} t={t} />
      <PartnerCta locale={locale} t={t} />
      <VisitCard location={primary} locale={locale} t={t} />
    </>
  );
}
