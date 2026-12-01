/**
 * Seeds Kafe Atsabe:
 *  - all `resource:action` permissions + default roles (SUPER_ADMIN, ADMIN, EDITOR, SUPPORT, VIEWER)
 *  - the first SUPER_ADMIN (SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD)
 *  - the 4 scroll scenes × 13 languages
 *  - every UI string (nav, footer, 6 pillars, story, status, forms, …) × 13 languages
 *  - site settings, the Dili café location, business services, and a SAMPLE menu / events
 *
 * Idempotent. Roles/permissions are always re-synced. Content is only created when missing, so admin edits are
 * never clobbered — set SEED_FORCE=true to overwrite scenes + UI translations with the bundled copy.
 */
import { PrismaClient, type Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  ALL_PERMISSIONS,
  DEFAULT_ROLES,
  LOCALE_CODES,
  SITE,
  UI_DICTIONARIES,
  scrollScenes,
  type LocalizedText,
} from '@kafe/shared';

const prisma = new PrismaClient();
const FORCE = process.env.SEED_FORCE === 'true';

const L = (en: string, tet?: string, pt?: string, id?: string): LocalizedText =>
  Object.fromEntries(Object.entries({ en, tet, pt, id }).filter(([, v]) => v)) as LocalizedText;

async function seedRbac() {
  for (const key of ALL_PERMISSIONS) {
    const [resource, action] = key.split(':');
    await prisma.permission.upsert({
      where: { key },
      create: { key, resource, action, description: `${action} ${resource}` },
      update: {},
    });
  }
  const perms = await prisma.permission.findMany();
  const byKey = new Map(perms.map((p) => [p.key, p.id]));

  for (const def of DEFAULT_ROLES) {
    const role = await prisma.role.upsert({
      where: { name: def.name },
      create: { name: def.name, description: def.description, isSystem: true },
      update: { description: def.description, isSystem: true },
    });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: def.permissions.map((k) => ({ roleId: role.id, permissionId: byKey.get(k)! })),
    });
  }
  console.log(`✔ RBAC: ${ALL_PERMISSIONS.length} permissions, ${DEFAULT_ROLES.length} roles`);
}

async function seedAdmin() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'admin@cafeatsabe.local').toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`✔ Admin user exists (${email}) — password unchanged`);
    return;
  }
  const generated = !process.env.SEED_ADMIN_PASSWORD;
  const password = process.env.SEED_ADMIN_PASSWORD || randomBytes(12).toString('base64url');
  const role = await prisma.role.findUniqueOrThrow({ where: { name: 'SUPER_ADMIN' } });
  await prisma.user.create({
    data: {
      email,
      name: process.env.SEED_ADMIN_NAME ?? 'Kafe Atsabe Admin',
      passwordHash: await bcrypt.hash(password, 12),
      roleId: role.id,
    },
  });
  console.log(`✔ Created SUPER_ADMIN ${email}`);
  if (generated) console.log(`  Generated password (shown once): ${password}`);
}

async function seedScenes() {
  const en = scrollScenes.en;
  for (const scene of en) {
    const row = await prisma.scrollScene.upsert({
      where: { sceneOrder: scene.sceneOrder },
      create: {
        sceneOrder: scene.sceneOrder,
        startPercent: scene.startPercent,
        endPercent: scene.endPercent,
        alignment: scene.alignment.toUpperCase() as never,
      },
      update: FORCE
        ? { startPercent: scene.startPercent, endPercent: scene.endPercent, alignment: scene.alignment.toUpperCase() as never }
        : {},
    });
    for (const locale of LOCALE_CODES) {
      const src = scrollScenes[locale].find((s) => s.sceneOrder === scene.sceneOrder);
      if (!src) throw new Error(`Missing scene ${scene.sceneOrder} for locale ${locale}`);
      // structural fields live on the scene row; everything else is per-locale copy
      const { sceneOrder: _o, startPercent: _s, endPercent: _e, alignment: _a, ...content } = src;
      await prisma.sceneTranslation.upsert({
        where: { sceneId_locale: { sceneId: row.id, locale } },
        create: { sceneId: row.id, locale, content: content as unknown as Prisma.InputJsonValue },
        update: FORCE ? { content: content as unknown as Prisma.InputJsonValue } : {},
      });
    }
  }
  console.log(`✔ Scenes: ${en.length} scenes × ${LOCALE_CODES.length} languages`);
}

async function seedTranslations() {
  let count = 0;
  for (const locale of LOCALE_CODES) {
    const dict = UI_DICTIONARIES[locale];
    for (const [key, value] of Object.entries(dict)) {
      if (!value) throw new Error(`Empty translation: ${locale}/${key}`);
      await prisma.uiTranslation.upsert({
        where: { locale_key: { locale, key } },
        create: { locale, key, value },
        update: FORCE ? { value } : {},
      });
      count++;
    }
  }
  console.log(`✔ UI translations: ${count} strings (${Object.keys(UI_DICTIONARIES.en).length} keys × ${LOCALE_CODES.length} languages)`);
}

async function seedSettings() {
  const set = (key: string, value: Prisma.InputJsonObject) =>
    prisma.siteSetting.upsert({ where: { key }, create: { key, value }, update: FORCE ? { value } : {} });

  await set('contact', { address: SITE.address, phone: SITE.phone, whatsapp: SITE.whatsapp, email: SITE.email });
  await set('social', { facebook: 'https://www.facebook.com/search/top?q=Kafe%20Atsabe' });
  // backgroundColor null → use the colour auto-detected into frames-manifest.json
  await set('frames', { enabled: true, backgroundColor: null, scrollHeightVh: 550 });
  console.log('✔ Site settings');
}

async function seedLocationsAndServices() {
  const mapUrl = 'https://www.google.com/maps/search/?api=1&query=Rua+Presidente+Nicolau+Lobato%2C+Dili%2C+Timor-Leste';
  await prisma.location.upsert({
    where: { slug: 'dili-flagship' },
    create: {
      slug: 'dili-flagship',
      name: L('Kafe Atsabe — Dili', 'Kafe Atsabe — Dili', 'Kafe Atsabe — Díli', 'Kafe Atsabe — Dili'),
      address: 'Rua Presidente Nicolau Lobato',
      city: 'Dili',
      country: 'Timor-Leste',
      phone: SITE.phone,
      whatsapp: SITE.whatsapp,
      email: SITE.email,
      mapUrl,
      hoursNote: L('Mon – Sun, 6:00 AM – 10:00 PM (Dili time)', 'Segunda – Domingu, 06:00 – 22:00 (Oras Dili)', 'Seg – Dom, 06:00 – 22:00 (Hora de Díli)', 'Sen – Min, 06:00 – 22:00 (Waktu Dili)'),
      isPrimary: true,
    },
    update: {},
  });

  const services = [
    {
      slug: 'export',
      icon: 'globe',
      sortOrder: 1,
      title: L('Export & International Partners', 'Esportasaun & Parseiru Internasionál', 'Exportação e Parceiros Internacionais', 'Ekspor & Mitra Internasional'),
      description: L(
        'We process and export Atsabe specialty coffee to roasters, importers and cafés abroad, with full traceability back to our farmer partners.',
        'Ami prosesa no esporta kafe espesialidade Atsabe ba torradór, importadór no kafe iha rai-li’ur, ho rastrabilidade to’o ami-nia agrikultór parseiru.',
        'Processamos e exportamos café de especialidade de Atsabe para torrefatores, importadores e cafés no estrangeiro, com rastreabilidade total até aos nossos agricultores parceiros.',
        'Kami mengolah dan mengekspor kopi spesialti Atsabe ke penyangrai, importir, dan kafe di luar negeri, dengan ketertelusuran penuh hingga petani mitra kami.',
      ),
    },
    {
      slug: 'wholesale',
      icon: 'store',
      sortOrder: 2,
      title: L('Wholesale for Cafés & Businesses', 'Faan Boot ba Kafe & Negósiu', 'Grossista para Cafés e Empresas', 'Grosir untuk Kafe & Bisnis'),
      description: L(
        'Fresh-roasted Atsabe beans for cafés, hotels and restaurants in Timor-Leste, with barista training and brewing support.',
        'Kafe-musan Atsabe torra foun ba kafe, otél no restaurante iha Timor-Leste, ho treinamentu barista no apoiu preparasaun.',
        'Grãos de Atsabe torrados na hora para cafés, hotéis e restaurantes em Timor-Leste, com formação de baristas e apoio na extração.',
        'Biji kopi Atsabe sangrai segar untuk kafe, hotel, dan restoran di Timor-Leste, lengkap dengan pelatihan barista dan dukungan penyeduhan.',
      ),
    },
    {
      slug: 'farmers',
      icon: 'sprout',
      sortOrder: 3,
      title: L('Farmer Partnerships', 'Parseria ho Agrikultór', 'Parcerias com Agricultores', 'Kemitraan dengan Petani'),
      description: L(
        'Fair price, training and long-term collaboration with the coffee farming families of Atsabe.',
        'Presu justu, treinamentu no kolaborasaun ba tempu naruk ho família agrikultór kafe iha Atsabe.',
        'Preço justo, formação e colaboração de longo prazo com as famílias cafeicultoras de Atsabe.',
        'Harga adil, pelatihan, dan kolaborasi jangka panjang dengan keluarga petani kopi Atsabe.',
      ),
    },
  ];
  for (const s of services) await prisma.businessService.upsert({ where: { slug: s.slug }, create: s, update: {} });
  console.log('✔ Location + business services');
}

/** SAMPLE menu so the site isn't empty. Replace names/prices in the backoffice (Menu). */
async function seedMenu() {
  const cats = [
    { slug: 'coffee', sortOrder: 1, name: L('Coffee', 'Kafe', 'Café', 'Kopi') },
    { slug: 'manual-brew', sortOrder: 2, name: L('Manual Brew', 'Kafe Manuál', 'Filtrado Manual', 'Seduh Manual') },
    { slug: 'cold', sortOrder: 3, name: L('Cold & Iced', 'Malirin', 'Frios e Gelados', 'Dingin & Es') },
    { slug: 'bites', sortOrder: 4, name: L('Bites', 'Hahán Ki’ik', 'Petiscos', 'Camilan') },
  ];
  const ids: Record<string, string> = {};
  for (const c of cats) {
    const row = await prisma.menuCategory.upsert({ where: { slug: c.slug }, create: c, update: {} });
    ids[c.slug] = row.id;
  }
  const items = [
    ['coffee', 'espresso', 1, '2.00', L('Espresso', 'Espresso', 'Espresso', 'Espresso'), L('Concentrated, syrupy and sweet — pure Atsabe.', 'Konsentradu, midar no matak — Atsabe loos.', 'Concentrado, encorpado e doce — Atsabe puro.', 'Pekat, manis, dan kaya — Atsabe murni.'), true],
    ['coffee', 'americano', 2, '2.50', L('Americano', 'Americano', 'Americano', 'Americano'), L('Espresso lengthened with hot water.', 'Espresso ho bee manas.', 'Espresso alongado com água quente.', 'Espresso dengan air panas.'), false],
    ['coffee', 'cappuccino', 3, '3.00', L('Cappuccino', 'Cappuccino', 'Cappuccino', 'Cappuccino'), L('Espresso, steamed milk and a velvety foam cap.', 'Espresso, tein manas no ahi-matan moos.', 'Espresso, leite vaporizado e espuma aveludada.', 'Espresso, susu panas, dan busa lembut.'), true],
    ['coffee', 'latte', 4, '3.50', L('Latte', 'Latte', 'Latte', 'Latte'), L('Silky steamed milk over a double shot.', 'Tein manas moos ba espresso rua.', 'Leite sedoso sobre um duplo.', 'Susu lembut di atas double shot.'), false],
    ['manual-brew', 'v60-atsabe', 1, '4.00', L('V60 Pour-over — Atsabe', 'V60 — Atsabe', 'V60 — Atsabe', 'V60 — Atsabe'), L('Clean, bright cup brewed to order from Atsabe beans.', 'Xíkara moos no nakloke, prepara bainhira ita husu.', 'Chávena limpa e brilhante, preparada na hora.', 'Seduhan bersih dan cerah, dibuat saat dipesan.'), true],
    ['cold', 'cold-brew', 1, '3.50', L('Cold Brew', 'Cold Brew', 'Cold Brew', 'Cold Brew'), L('Steeped slowly for a smooth, low-acid finish.', 'Tau iha bee malirin ba oras barak — mamar no la azedu.', 'Infusão lenta para um final suave e pouco ácido.', 'Diseduh perlahan, lembut dan rendah asam.'), true],
    ['cold', 'iced-latte', 2, '3.75', L('Iced Latte', 'Iced Latte', 'Iced Latte', 'Es Latte'), L('Espresso and cold milk over ice.', 'Espresso ho tein malirin no jelu.', 'Espresso e leite frio com gelo.', 'Espresso dan susu dingin dengan es.'), false],
    ['bites', 'butter-croissant', 1, '2.50', L('Butter Croissant', 'Butter Croissant', 'Croissant de Manteiga', 'Croissant Mentega'), L('Flaky and baked fresh — perfect with a flat white.', 'Tahu foun, di’ak ho kafe.', 'Folhado e fresco — ideal com um café.', 'Renyah dan segar — pas dengan kopi.'), false],
  ] as const;
  for (const [cat, slug, sortOrder, price, name, description, isFeatured] of items) {
    await prisma.menuItem.upsert({
      where: { slug },
      create: { categoryId: ids[cat], slug, sortOrder, price, name, description, isFeatured },
      update: {},
    });
  }
  console.log('✔ Sample menu (edit in backoffice)');
}

/** SAMPLE events — seeded unpublished so nothing invented goes live. Edit + publish in the backoffice. */
async function seedEvents() {
  const day = 24 * 3600_000;
  const start = (n: number, hour: number) => {
    const d = new Date(Date.now() + n * day);
    d.setUTCHours(hour - 9, 0, 0, 0); // hour is Dili time (UTC+9)
    return d;
  };
  const events = [
    { slug: 'sample-cupping-morning', startsAt: start(14, 9), endsAt: start(14, 11), title: L('Atsabe Cupping Morning (sample)', 'Dadeer Kupping Atsabe (ezemplu)', 'Manhã de Prova Atsabe (exemplo)', 'Pagi Cupping Atsabe (contoh)'), description: L('Taste the highlands side by side with our team. Replace this sample in the backoffice.', 'Tein sabór foho-leten hamutuk ho ami-nia ekipa.', 'Prove as terras altas lado a lado com a nossa equipa.', 'Cicipi dataran tinggi bersama tim kami.') },
    { slug: 'sample-barista-basics', startsAt: start(28, 14), endsAt: start(28, 16), title: L('Barista Basics Workshop (sample)', 'Workshop Barista Báziku (ezemplu)', 'Workshop de Baristas (exemplo)', 'Workshop Dasar Barista (contoh)'), description: L('Hands-on brewing session. Replace this sample in the backoffice.', 'Sesaun prátika preparasaun kafe.', 'Sessão prática de extração.', 'Sesi praktik penyeduhan.') },
  ];
  for (const e of events) {
    await prisma.event.upsert({ where: { slug: e.slug }, create: { ...e, venue: 'Kafe Atsabe, Dili', isPublished: false }, update: {} });
  }
  console.log('✔ Sample events (unpublished)');
}

async function main() {
  await seedRbac();
  await seedAdmin();
  await seedScenes();
  await seedTranslations();
  await seedSettings();
  await seedLocationsAndServices();
  await seedMenu();
  await seedEvents();
  if (FORCE) console.log('ℹ SEED_FORCE=true: scenes and UI translations were overwritten with bundled copy');
  const manifest = resolve(__dirname, '../../web/public/frames/frames-manifest.json');
  if (!existsSync(manifest)) console.log('⚠ Frames not found — run `npm run frames` before starting the web app.');
  else console.log(`✔ Frames manifest: ${JSON.parse(readFileSync(manifest, 'utf8')).totalFrames} frames`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
