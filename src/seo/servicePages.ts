import type { Project } from '../types';

/**
 * Service landing pages, rendered to static HTML at build time by seo-plugin.ts.
 *
 * The portfolio is one page, so on its own it can only rank for one set of searches
 * (mostly the name). Each page here targets one service search ("react native developer",
 * "laravel developer in pakistan", ...) with its own title, intro, matching client
 * projects from src/data.ts and FAQs, so Google has a specific URL to rank for it.
 *
 * Copy rules: only facts that are already in src/data.ts. No prices, no invented clients.
 */
export interface ServicePage {
  slug: string;
  /** <title>, keep under ~60 characters */
  title: string;
  /** meta description, keep under ~155 characters */
  description: string;
  h1: string;
  /** short label for link lists */
  label: string;
  /** schema.org Service name */
  serviceType: string;
  intro: string[];
  offers: string[];
  /** picks the client projects shown on the page */
  match: (p: Project) => boolean;
  /** questions from `faqs` in src/data.ts, matched exactly */
  faqQuestions: string[];
  /** YYYY-MM-DD of the last real content change, used as lastmod in the sitemap */
  updated: string;
}

const has = (p: Project, ...tech: string[]) =>
  p.technologies.some((t) => tech.some((x) => t.toLowerCase().includes(x.toLowerCase())));
const text = (p: Project) => `${p.title} ${p.category} ${p.description}`;

export const servicePages: ServicePage[] = [
  {
    slug: 'mobile-app-developer-pakistan',
    label: 'Mobile app developer in Pakistan',
    title: 'Mobile App Developer in Pakistan | Android & iOS | Abdul Haseeb',
    description:
      'Hire a mobile app developer in Karachi, Pakistan for Android and iOS apps in React Native and Flutter, with the Laravel backend and admin panel included.',
    h1: 'Mobile app developer in Pakistan for Android and iOS',
    serviceType: 'Mobile App Development',
    intro: [
      'I am Abdul Haseeb, a mobile app developer in Karachi, Pakistan. I build cross-platform Android and iOS apps with React Native and Flutter, and I usually build the Laravel or Node.js backend and the admin panel behind them too, so one person owns the whole product.',
      'Since 2017 I have shipped apps for grocery stores, delivery fleets, property managers, cleaning services and online shops in Pakistan, the UAE, Europe and the US, and taken them through App Store and Google Play review.',
    ],
    offers: [
      'One codebase for Android and iOS (React Native CLI, Expo or Flutter)',
      'Backend, REST APIs and admin panel in Laravel or Node.js',
      'Firebase, push notifications, maps, real-time tracking and payment gateways',
      'App Store and Google Play publishing, then maintenance after launch',
    ],
    match: (p) => !!p.platforms?.some((x) => x === 'iOS' || x === 'Android'),
    faqQuestions: [
      'Do you develop both Android and iOS applications?',
      'Can I hire you as a freelance app developer from Pakistan?',
      'How much does it cost to build a mobile app?',
      'Can you publish my app on Google Play and the App Store?',
    ],
    updated: '2026-12-11',
  },
  {
    slug: 'react-native-developer',
    label: 'React Native developer',
    title: 'Hire a React Native Developer | Abdul Haseeb, Pakistan',
    description:
      'Senior React Native developer (CLI and Expo, TypeScript) with 5+ years and store-published apps. Remote for clients in the UAE, Europe, the US and Pakistan.',
    h1: 'Hire a senior React Native developer',
    serviceType: 'React Native App Development',
    intro: [
      'React Native is the framework I have used the most. I have built React Native apps with the CLI and with Expo, in TypeScript, with Redux or Context for state, and shipped them to both stores from one codebase.',
      'Most of my React Native projects also needed a backend, so I connect the app to a Laravel or Node.js API and build the admin panel the client uses every day. I can start a new app or take over and fix an existing one.',
    ],
    offers: [
      'New React Native apps from Figma designs to store release',
      'Taking over, debugging and speeding up existing React Native apps',
      'Customer, driver and merchant apps that share one backend',
      'Remote full-time, contract or freelance work',
    ],
    match: (p) => has(p, 'React Native'),
    faqQuestions: [
      'React Native or Flutter: which should I choose for my app?',
      'Can you convert Figma designs into fully functional apps?',
      'Can you work on existing projects?',
      'Are you available for freelance or full-time opportunities?',
    ],
    updated: '2026-12-11',
  },
  {
    slug: 'laravel-developer',
    label: 'Laravel developer',
    title: 'Laravel Developer in Pakistan | Web Apps, CMS & APIs',
    description:
      'Laravel and PHP developer in Karachi, Pakistan: e-commerce sites, CRMs, CMS and admin panels, and REST APIs for mobile apps. 5+ years, clients worldwide.',
    h1: 'Laravel developer for web apps, admin panels and APIs',
    serviceType: 'Laravel Web Development',
    intro: [
      'Laravel is the backend behind most of my client work. I use it for e-commerce websites, CRMs, content management systems, admin panels and the REST APIs that my mobile apps talk to.',
      'Clients include e-commerce stores, real estate companies and corporate businesses, several of them in the UAE. I work with MySQL, queued jobs and payment gateways, and I can also maintain or migrate an existing Laravel or PHP site.',
    ],
    offers: [
      'Custom Laravel web applications and admin dashboards',
      'REST APIs and backends for React Native and Flutter apps',
      'E-commerce, CRM and CMS builds in Laravel and PHP',
      'Maintenance, bug fixing and performance work on existing sites',
    ],
    match: (p) => has(p, 'Laravel'),
    faqQuestions: [
      'Can you build the admin panel and backend too, or only the app?',
      'Can you build ERP, HRM, CRM or school management software?',
      'Can you work on existing projects?',
      'How do you ensure code quality?',
    ],
    updated: '2026-12-11',
  },
  {
    slug: 'ecommerce-app-development',
    label: 'E-commerce app and marketplace development',
    title: 'E-commerce App & Multi-Vendor Marketplace Developer',
    description:
      'E-commerce apps, online stores and multi-vendor marketplaces with cart, payments, order tracking and admin panel. React Native, Flutter, Laravel, Magento.',
    h1: 'E-commerce app and multi-vendor marketplace development',
    serviceType: 'E-commerce Development',
    intro: [
      'I build online stores as mobile apps and websites: product catalogue, cart, checkout with a payment gateway, order tracking and the admin panel that runs it. I have also built multi-vendor marketplaces with vendor dashboards and commission management.',
      'My e-commerce work runs on React Native and Flutter for the apps, and Laravel, Magento and PrestaShop on the web, for stores in the UAE, the Netherlands and Pakistan.',
    ],
    offers: [
      'Shopping apps for Android and iOS plus the matching website',
      'Multi-vendor marketplaces with vendor dashboards and commissions',
      'Payment gateway, inventory and order management',
      'Grocery and supermarket apps with delivery slots',
    ],
    match: (p) => /e-?commerce|marketplace|grocery|supermarket/i.test(`${p.title} ${p.category}`),
    faqQuestions: [
      'Do you build e-commerce websites and multi-vendor marketplaces?',
      'Can you build the admin panel and backend too, or only the app?',
      'How much does it cost to build a mobile app?',
    ],
    updated: '2026-12-11',
  },
  {
    slug: 'delivery-app-development',
    label: 'Food and grocery delivery app development',
    title: 'Food & Grocery Delivery App Developer | Abdul Haseeb',
    description:
      'Food delivery, grocery delivery and booking apps with customer, driver and merchant apps, real-time tracking and an admin panel. React Native and Flutter.',
    h1: 'Food and grocery delivery app development',
    serviceType: 'Delivery App Development',
    intro: [
      'A delivery business needs more than one app. I build the customer app, the driver or rider app, and the admin panel that dispatches orders, all on one backend, with real-time order tracking and payments.',
      'I have built this for food delivery, grocery delivery and on-demand service businesses, using React Native or Flutter for the apps and Laravel, CodeIgniter or Node.js for the backend.',
    ],
    offers: [
      'Customer, driver and merchant apps from one backend',
      'Real-time order and rider tracking',
      'Admin panel for orders, riders, stores and payouts',
      'On-demand booking apps for services such as cleaning',
    ],
    match: (p) => /deliver|motboy|grubsy|rizq|tyloz/i.test(p.title),
    faqQuestions: [
      'How long does it take to build an app like a food delivery or grocery app?',
      'Which industries have you built apps for?',
      'Do you provide maintenance after the app goes live?',
    ],
    updated: '2026-12-11',
  },
  {
    slug: 'real-estate-crm-development',
    label: 'Real estate CRM and property app development',
    title: 'Real Estate CRM & Property Management App Developer',
    description:
      'Custom real estate CRM, lead management and property management apps for agents, landlords and tenants. Laravel admin panels and React Native mobile apps.',
    h1: 'Real estate CRM and property management apps',
    serviceType: 'CRM Software Development',
    intro: [
      'I build software for real estate teams: CRMs for lead tracking and client follow-ups, mobile apps for agents in the field, landlord and tenant apps, and property portals.',
      'These run on Laravel for the CRM and admin panel and React Native for the mobile apps, for agencies, property developers and landlords.',
    ],
    offers: [
      'Lead tracking and follow-up CRM for sales teams',
      'Mobile CRM apps for agents in the field',
      'Landlord and tenant apps for rent and property management',
      'Property listing portals and showcase websites',
    ],
    match: (p) => /real estate|property|properties|crm|landlord/i.test(text(p)),
    faqQuestions: [
      'Can you build ERP, HRM, CRM or school management software?',
      'Can you build the admin panel and backend too, or only the app?',
      'Can you work on existing projects?',
    ],
    updated: '2026-12-11',
  },
];
