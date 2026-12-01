/**
 * English UI dictionary — the source of truth for keys.
 * Every other locale file must define exactly these keys (enforced by the `UiDictionary` type).
 * `{placeholder}` tokens are interpolated at runtime and must be kept in every translation.
 */
export const en = {
  // Navigation
  'nav.home': 'Home',
  'nav.about': 'About Us',
  'nav.business': 'Our Business',
  'nav.events': 'Events',
  'nav.menu': 'Our Menu',
  'nav.find': 'Find Us',
  'nav.contact': 'Contact',
  'nav.language': 'Language',
  'nav.toggle': 'Open navigation menu',

  // Common
  'common.learnMore': 'Learn more',
  'common.viewAll': 'View all',
  'common.loading': 'Loading…',
  'common.backHome': 'Back to home',
  'common.notFound': 'This page could not be found.',
  'common.backToTop': 'Back to top',

  // Café status badge (Asia/Dili time)
  'status.open': 'Open now',
  'status.closed': 'Closed',
  'status.closesAt': 'Closes at {time}',
  'status.opensAt': 'Opens at {time}',
  'status.hours': 'Mon – Sun · 06:00 – 22:00 (Dili time)',

  // Scroll experience
  'scene.loading': 'Warming up the pour…',
  'scene.skip': 'Skip intro',

  // Footer
  'footer.tagline': 'Original Timor-Leste coffee. From the highlands of Atsabe to your cup, we craft every perfect pour.',
  'footer.explore': 'Explore',
  'footer.visit': 'Visit us',
  'footer.hours': 'Opening hours',
  'footer.follow': 'Follow us',
  'footer.rights': '© {year} Kafe Atsabe. All rights reserved.',

  // Home sections
  'home.storyEyebrow': 'Our story',
  'home.highlights': 'From our menu',
  'home.partnerTitle': 'Partner with us',
  'home.partnerBody': 'We process and export specialty coffee from Atsabe to the world — fair prices for farmers, exceptional quality for you.',
  'home.visitTitle': 'Visit us in Dili',

  // About
  'about.eyebrow': 'About us',
  'about.title': 'From mango fields in Australia to the highlands of Atsabe',
  'about.story': 'Kafe Atsabe started in 2017 with one of the children of coffee farmers. With deep knowledge as a barista, and after working as a seasonal worker in Australia picking mangoes to save enough money, our founder returned to Timor-Leste with a vision: to transform the Timor-Leste coffee sector — especially Atsabe coffee — into a source of pride, prosperity and opportunity for the people of Timor-Leste. Every cup carries the story of the farmers, the land and Timorese heritage.',
  'about.visionTitle': 'Leading Timor-Leste Coffee to the World',
  'about.vision': 'To become the leading specialty coffee brand, processing and exporting Timor-Leste coffee to the world — connecting the rich coffee heritage of Atsabe and Timor-Leste with global markets while creating sustainable prosperity for farmers, employees and communities.',
  'about.driveTitle': 'What Drives Us',
  'about.pillar1.title': 'Serve Exceptional Coffee',
  'about.pillar1.body': 'Deliver high-quality specialty coffee reflecting the unique taste and culture of Atsabe.',
  'about.pillar2.title': 'Support Local Farmers',
  'about.pillar2.body': 'Build strong partnerships with coffee farmers through fair price, training and long-term collaboration.',
  'about.pillar3.title': 'Develop People',
  'about.pillar3.body': 'Create employment opportunities and professional development for farmers, baristas and young people in Timor-Leste.',
  'about.pillar4.title': 'Promote Timor-Leste Globally',
  'about.pillar4.body': 'Showcase Timorese coffee, culture and hospitality locally and internationally, bringing Timor-Leste to the international specialty coffee market.',
  'about.pillar5.title': 'Maintain Excellence',
  'about.pillar5.body': 'Uphold high standards in coffee sourcing, roasting, brewing, customer service and business management.',
  'about.pillar6.title': 'Drive Sustainable Growth',
  'about.pillar6.body': "Reinvest in innovation, quality improvement and community development to strengthen Timor-Leste's economy.",

  // Business & export
  'business.title': 'Our Business & Export',
  'business.lead': 'From the highlands of Atsabe to cafés and roasters around the world — partner with us for wholesale and export of Timor-Leste specialty coffee.',
  'business.cta': 'Start a wholesale or export inquiry',

  // Events
  'events.title': 'Events',
  'events.lead': 'Cuppings, tastings and community gatherings at Kafe Atsabe.',
  'events.upcoming': 'Upcoming events',
  'events.empty': 'No events are scheduled right now. Please check back soon.',
  'events.timezone': 'All times are Dili time (UTC+09:00).',

  // Menu
  'menu.title': 'Our Menu',
  'menu.lead': 'Specialty coffee and light bites, crafted with Atsabe beans.',
  'menu.unavailable': 'Currently unavailable',

  // Find us
  'find.title': 'Find Us',
  'find.lead': 'Come and taste Atsabe in the heart of Dili.',
  'find.directions': 'Get directions',
  'find.address': 'Address',

  // Contact + form
  'contact.title': 'Contact',
  'contact.lead': 'Questions, wholesale or export enquiries? Send us a message and we will reply as soon as we can.',
  'form.name': 'Full name',
  'form.email': 'Email address',
  'form.phone': 'Phone / WhatsApp',
  'form.company': 'Company (optional)',
  'form.country': 'Country (optional)',
  'form.message': 'Message',
  'form.type': 'Inquiry type',
  'form.type.contact': 'General question',
  'form.type.wholesale': 'Wholesale',
  'form.type.export': 'Export / international partner',
  'form.submit': 'Send message',
  'form.sending': 'Sending…',
  'form.success': 'Thank you! Your message has been received.',
  'form.error': 'Something went wrong. Please try again.',
  'form.required': 'This field is required.',

  // SEO
  'meta.description': 'Kafe Atsabe — original Timor-Leste specialty coffee, from the highlands of Atsabe to your cup. Café in Dili, wholesale and export.',
} as const;

export type UiKey = keyof typeof en;
export type UiDictionary = Record<UiKey, string>;
