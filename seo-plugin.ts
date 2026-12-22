import type { Plugin } from 'vite';
import {
  personalInfo,
  services,
  faqs,
  projects,
  experiences,
  skillCategories,
  education,
} from './src/data';
import { servicePages, type ServicePage } from './src/seo/servicePages';

/**
 * Build-time SEO / AEO / GEO plugin.
 *
 * The portfolio is a client-rendered React SPA, so crawlers that do not run
 * JavaScript (most AI answer engines: GPTBot, PerplexityBot, ClaudeBot, ...)
 * would otherwise see an empty <div id="root">. This plugin, using the same
 * data the React app renders from (src/data.ts):
 *   1. injects a semantic static HTML version of the page inside #root
 *      (React replaces it as soon as it mounts),
 *   2. injects JSON-LD structured data (Person, WebSite, ProfessionalService, FAQPage),
 *   3. emits sitemap.xml, llms.txt and llms-full.txt into the build output.
 */

const SITE = personalInfo.siteUrl.replace(/\/$/, '');
const URL = `${SITE}/`;

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Project name without its subtitle, for descriptive link text ("Rizq Mart website").
const shortName = (title: string) => title.split(/\s[–—-]\s/)[0].trim();

const sameAs = [personalInfo.linkedin, personalInfo.github];

// +92 315 8494192 in international (E.164) form, built from the local number.
const PHONE = `+92${personalInfo.phone.replace(/^0/, '')}`;
const OG_IMAGE = `${SITE}/og-image.jpg`;
const pageUrl = (slug: string) => `${SITE}/services/${slug}/`;

function jsonLd() {
  const person = {
    '@type': 'Person',
    '@id': `${URL}#person`,
    name: personalInfo.name,
    url: URL,
    image: `${SITE}/profile.jpeg`,
    jobTitle: ['Full Stack Developer', 'Mobile App Developer', 'React Native Developer'],
    description: personalInfo.summary,
    email: `mailto:${personalInfo.email}`,
    telephone: PHONE,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: PHONE,
      email: personalInfo.email,
      url: `https://wa.me/${PHONE.slice(1)}`,
      availableLanguage: ['English', 'Urdu'],
      areaServed: 'Worldwide',
    },
    knowsLanguage: ['English', 'Urdu'],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Karachi',
      addressRegion: 'Sindh',
      addressCountry: 'PK',
    },
    worksFor: { '@type': 'Organization', name: experiences[0].company },
    alumniOf: education.map((e) => ({ '@type': 'EducationalOrganization', name: e.school })),
    hasOccupation: {
      '@type': 'Occupation',
      name: 'Full Stack Developer',
      occupationLocation: { '@type': 'Country', name: 'Pakistan' },
      skills: skillCategories.flatMap((c) => c.skills).join(', '),
    },
    knowsAbout: [
      'Full Stack Development',
      'React Native',
      'Expo',
      'Flutter',
      'Cross-Platform App Development',
      'React.js',
      'Next.js',
      'Node.js',
      'Laravel',
      'PHP',
      'TypeScript',
      'JavaScript',
      'Mobile App Development',
      'Android App Development',
      'iOS App Development',
      'SaaS Development',
      'ERP Software Development',
      'HRM Software',
      'CRM Development',
      'School Management Systems',
      'E-commerce Development',
      'Multi Vendor Marketplace Development',
      'REST API Development',
      'GraphQL',
      'API Integration',
      'Payment Gateway Integration',
      'Firebase',
      'AI Automation',
    ],
    sameAs,
  };

  const website = {
    '@type': 'WebSite',
    '@id': `${URL}#website`,
    url: URL,
    name: `${personalInfo.name} | Full Stack Developer Portfolio`,
    inLanguage: 'en',
    author: { '@id': `${URL}#person` },
  };

  const service = {
    '@type': 'ProfessionalService',
    '@id': `${URL}#services`,
    name: `${personalInfo.name}: Full Stack, Mobile App & Custom Software Development`,
    url: URL,
    description:
      'Mobile app development (React Native, Flutter), full stack web development (React.js, Next.js, Node.js, Laravel), SaaS, ERP, CRM and e-commerce software for clients worldwide.',
    image: OG_IMAGE,
    telephone: PHONE,
    email: personalInfo.email,
    provider: { '@id': `${URL}#person` },
    areaServed: [
      { '@type': 'Country', name: 'Pakistan' },
      { '@type': 'Country', name: 'United Arab Emirates' },
      { '@type': 'Country', name: 'United States' },
      { '@type': 'Place', name: 'Europe' },
      { '@type': 'Place', name: 'Worldwide' },
    ],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Karachi',
      addressRegion: 'Sindh',
      addressCountry: 'PK',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Development services',
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.title, description: s.description },
      })),
    },
  };

  const faqPage = {
    '@type': 'FAQPage',
    '@id': `${URL}#faq`,
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  const profilePage = {
    '@type': 'ProfilePage',
    '@id': `${URL}#profile`,
    url: URL,
    name: `${personalInfo.name} | Mobile App & Full Stack Developer`,
    inLanguage: 'en',
    isPartOf: { '@id': `${URL}#website` },
    mainEntity: { '@id': `${URL}#person` },
    primaryImageOfPage: { '@type': 'ImageObject', url: OG_IMAGE, width: 1200, height: 630 },
  };

  // Every shipped client project, with its live web / store links when it has them.
  const portfolio = {
    '@type': 'ItemList',
    '@id': `${URL}#projects`,
    name: `${personalInfo.name}: client projects`,
    numberOfItems: projects.length,
    itemListElement: projects.map((p, i) => {
      const links = [p.webUrl, p.playStoreUrl, p.appStoreUrl].filter(Boolean) as string[];
      return {
        '@type': 'ListItem',
        position: i + 1,
        item: {
          // CreativeWork, not SoftwareApplication: Google reports SoftwareApplication
          // items without price or rating as invalid in Search Console.
          '@type': 'CreativeWork',
          name: p.title,
          description: p.description,
          genre: p.category,
          keywords: p.technologies.join(', '),
          creator: { '@id': `${URL}#person` },
          ...(links[0] && { url: links[0] }),
          ...(links.length > 1 && { sameAs: links.slice(1) }),
        },
      };
    }),
  };

  const data = {
    '@context': 'https://schema.org',
    '@graph': [person, website, profilePage, service, portfolio, faqPage],
  };
  // Escape "<" so the JSON can never close the script tag.
  return JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
}

function staticHtml() {
  const projectItems = projects
    .map((p) => {
      const links = [
        p.webUrl && `<a href="${esc(p.webUrl)}">${esc(shortName(p.title))} website</a>`,
        p.appStoreUrl && `<a href="${esc(p.appStoreUrl)}">${esc(shortName(p.title))} on the App Store</a>`,
        p.playStoreUrl && `<a href="${esc(p.playStoreUrl)}">${esc(shortName(p.title))} on Google Play</a>`,
      ]
        .filter(Boolean)
        .join(' · ');
      return `<article><h3>${esc(p.title)}</h3><p><em>${esc(p.category)}</em>. ${esc(
        p.description,
      )}</p><p>Tech: ${esc(p.technologies.join(', '))}</p>${links ? `<p>${links}</p>` : ''}</article>`;
    })
    .join('\n');

  const expItems = experiences
    .map(
      (e) =>
        `<li><strong>${esc(e.position)}</strong>, ${esc(e.company)} (${esc(e.duration)}, ${esc(
          e.location,
        )})</li>`,
    )
    .join('\n');

  const serviceItems = services
    .map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p></li>`)
    .join('\n');

  const skillItems = skillCategories
    .map((c) => `<li><strong>${esc(c.title)}:</strong> ${esc(c.skills.join(', '))}</li>`)
    .join('\n');

  const faqItems = faqs
    .map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`)
    .join('\n');

  return `
      <div class="seo-static">
        <header>
          <h1>${esc(personalInfo.name)}, Mobile App &amp; Full Stack Developer in Karachi, Pakistan</h1>
          <p>${esc(personalInfo.title)}</p>
          <p>${esc(personalInfo.summary)}</p>
          <p>Location: ${esc(personalInfo.location)} · Open to remote full-time, contract and freelance work</p>
          <p><a href="${esc(personalInfo.linkedin)}">LinkedIn</a> · <a href="${esc(
            personalInfo.github,
          )}">GitHub</a> · <a href="mailto:${esc(personalInfo.email)}">Email</a> · <a href="https://wa.me/${PHONE.slice(1)}">WhatsApp ${esc(PHONE)}</a></p>
        </header>
        <section><h2>Services</h2><ul>${serviceItems}</ul>
          <p>${servicePages.map((sp) => `<a href="/services/${sp.slug}/">${esc(sp.label)}</a>`).join(' · ')}</p></section>
        <section><h2>Skills</h2><ul>${skillItems}</ul></section>
        <section><h2>Experience</h2><ul>${expItems}</ul></section>
        <section><h2>Featured Projects</h2>${projectItems}</section>
        <section><h2>Frequently Asked Questions</h2>${faqItems}</section>
      </div>`;
}

function llmsTxt() {
  return `# ${personalInfo.name}

> ${personalInfo.name} is a Karachi-based mobile app and full stack developer (React Native, Flutter, React.js, Next.js, Node.js, Laravel) who has shipped ${projects.length} client projects for businesses in Pakistan, the UAE, Europe and the US.

${personalInfo.summary}

Best for: Android & iOS apps (React Native or Flutter) with a Laravel or Node.js backend and admin panel; e-commerce, grocery and food delivery apps; multi-vendor marketplaces; real estate CRM; corporate websites. Contact: WhatsApp ${PHONE}, ${personalInfo.email}.

Location: ${personalInfo.location}. Open to remote full-time, contract and freelance work.

## Profiles
- Portfolio: ${URL}
- LinkedIn: ${personalInfo.linkedin}
- GitHub: ${personalInfo.github}
- WhatsApp: https://wa.me/${PHONE.slice(1)} (${PHONE})
- Email: ${personalInfo.email}
- Full version of this file (case studies, service pages): ${SITE}/llms-full.txt

## Service pages
${servicePages.map((sp) => `- [${sp.label}](${pageUrl(sp.slug)}): ${sp.description}`).join('\n')}

## Services
${services.map((s) => `- ${s.title}: ${s.description}`).join('\n')}

## Skills
${skillCategories.map((c) => `- ${c.title}: ${c.skills.join(', ')}`).join('\n')}

## Experience
${experiences.map((e) => `- ${e.position}, ${e.company} (${e.duration})`).join('\n')}

## Projects
${projects
  .map((p) => {
    const links = [
      p.webUrl && `web ${p.webUrl}`,
      p.playStoreUrl && `Google Play ${p.playStoreUrl}`,
      p.appStoreUrl && `App Store ${p.appStoreUrl}`,
    ].filter(Boolean);
    return `- ${p.title} (${p.category}). Tech: ${p.technologies.slice(0, 5).join(', ')}.${
      links.length ? ` Links: ${links.join(', ')}` : ''
    }`;
  })
  .join('\n')}

## FAQ
${faqs.map((f) => `### ${f.question}\n${f.answer}`).join('\n\n')}
`;
}

/**
 * llms-full.txt: the long version of llms.txt for AI answer engines that want
 * everything in one fetch (full project case studies and every service page).
 */
function llmsFullTxt() {
  const projectBlock = (p: (typeof projects)[number]) => {
    const lines = [
      `### ${p.title}`,
      `Category: ${p.category}. Platforms: ${(p.platforms ?? []).join(', ') || 'n/a'}.`,
      p.description,
      p.problem && `Problem: ${p.problem}`,
      p.solution && `Solution: ${p.solution}`,
      p.features.length ? `Features: ${p.features.map((f) => f.replace(/\.$/, '')).join('; ')}.` : '',
      p.results && `Results: ${p.results}`,
      `Tech: ${p.technologies.join(', ')}.`,
      [
        p.webUrl && `Website: ${p.webUrl}`,
        p.playStoreUrl && `Google Play: ${p.playStoreUrl}`,
        p.appStoreUrl && `App Store: ${p.appStoreUrl}`,
      ]
        .filter(Boolean)
        .join(' | '),
    ];
    return lines.filter(Boolean).join('\n');
  };
  const pageBlock = (sp: ServicePage) =>
    [
      `### ${sp.h1}`,
      `URL: ${pageUrl(sp.slug)}`,
      ...sp.intro,
      `What is included:\n${sp.offers.map((o) => `- ${o}`).join('\n')}`,
    ].join('\n\n');

  return `${llmsTxt()}
## Service pages in full

${servicePages.map(pageBlock).join('\n\n')}

## Project case studies

${projects.map(projectBlock).join('\n\n')}
`;
}

// ---------------------------------------------------------------------------
// Service landing pages (/services/<slug>/): plain static HTML, no JavaScript
// bundle, so they are fast and fully readable by every crawler.
// ---------------------------------------------------------------------------

const GA_ID = 'G-KWQDM49SLN';
const WHATSAPP = `https://wa.me/${PHONE.slice(1)}`;

const pageCss = `
@font-face{font-family:"Bricolage Grotesque";font-style:normal;font-weight:200 800;font-display:swap;src:url("/fonts/bricolage-grotesque-latin.woff2") format("woff2")}
*{box-sizing:border-box}
body{margin:0;background:#eef0f3;color:#121417;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:#1757c2}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
.top{background:#fff;border-bottom:1px solid #e2e5ea}
.top .wrap{display:flex;align-items:center;justify-content:space-between;height:56px;gap:12px}
.brand{display:flex;align-items:center;gap:10px;color:#121417;text-decoration:none;font:600 17px "Bricolage Grotesque",system-ui,sans-serif}
.brand img{width:32px;height:32px;border-radius:9px;object-fit:cover;object-position:top}
.btn{display:inline-flex;align-items:center;min-height:40px;padding:0 18px;border-radius:999px;background:#0b7a55;color:#fff;font-weight:600;text-decoration:none}
.btn:hover{background:#08643f}
.btn.ghost{background:#fff;color:#121417;border:1px solid #e2e5ea}
.crumbs{font-size:14px;color:#565c66;margin:24px 0 0}
.crumbs a{color:#565c66}
h1,h2,h3{font-family:"Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.02em;line-height:1.15}
h1{font-size:clamp(32px,5vw,48px);margin:12px 0 16px}
h2{font-size:26px;margin:0 0 16px}
h3{font-size:18px;margin:0 0 4px}
.lead p{font-size:18px;color:#2b2f35;max-width:65ch}
.cta{display:flex;flex-wrap:wrap;gap:10px;margin:24px 0 8px}
section{margin:40px 0}
.card{background:#fff;border:1px solid #e2e5ea;border-radius:16px;padding:20px 22px}
.offers{list-style:none;padding:0;display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.offers li{background:#fff;border:1px solid #e2e5ea;border-radius:12px;padding:14px 16px}
.projects{display:grid;gap:12px}
.meta{font-size:14px;color:#565c66;margin:0 0 8px}
.tech{font-size:14px;color:#565c66;margin:8px 0 0}
.links{font-size:14px;margin:8px 0 0}
.faq h3{margin-top:18px}
.faq p{margin:4px 0 0;color:#2b2f35}
.related{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0}
.related a{display:inline-block;padding:8px 14px;border-radius:999px;background:#fff;border:1px solid #e2e5ea;color:#121417;text-decoration:none;font-size:15px}
footer{border-top:1px solid #e2e5ea;margin-top:56px;padding:24px 0 40px;font-size:14px;color:#565c66}
`;

function pageShell(opts: { title: string; description: string; url: string; jsonLd: object; body: string }) {
  const ld = JSON.stringify(opts.jsonLd).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(opts.title)}</title>
<meta name="description" content="${esc(opts.description)}" />
<link rel="canonical" href="${opts.url}" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="preload" href="/fonts/bricolage-grotesque-latin.woff2" as="font" type="font/woff2" crossorigin />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Abdul Haseeb Portfolio" />
<meta property="og:url" content="${opts.url}" />
<meta property="og:title" content="${esc(opts.title)}" />
<meta property="og:description" content="${esc(opts.description)}" />
<meta property="og:image" content="${OG_IMAGE}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(opts.title)}" />
<meta name="twitter:description" content="${esc(opts.description)}" />
<meta name="twitter:image" content="${OG_IMAGE}" />
<meta name="theme-color" content="#ffffff" />
<script type="application/ld+json">${ld}</script>
<style>${pageCss}</style>
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>
<script defer src="/track.js"></script>
</head>
<body>
<header class="top"><div class="wrap">
<a class="brand" href="/"><img src="/profile.jpeg" alt="" width="32" height="32" />${esc(personalInfo.name)}</a>
<a class="btn" href="${WHATSAPP}" rel="noopener">WhatsApp</a>
</div></header>
<main class="wrap">
${opts.body}
</main>
<footer><div class="wrap">
<p><a href="/">${esc(personalInfo.name)}</a>, ${esc(personalInfo.location)} · <a href="mailto:${esc(personalInfo.email)}">${esc(personalInfo.email)}</a> · <a href="${WHATSAPP}" rel="noopener">WhatsApp ${esc(PHONE)}</a> · <a href="${esc(personalInfo.linkedin)}" rel="noopener">LinkedIn</a> · <a href="${esc(personalInfo.github)}" rel="noopener">GitHub</a></p>
</div></footer>
</body>
</html>
`;
}

const breadcrumb = (items: { name: string; url: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
});

const personRef = {
  '@type': 'Person',
  '@id': `${URL}#person`,
  name: personalInfo.name,
  url: URL,
  sameAs,
};

function ctaHtml() {
  return `<div class="cta"><a class="btn" href="${WHATSAPP}" rel="noopener">Message me on WhatsApp</a><a class="btn ghost" href="mailto:${esc(
    personalInfo.email,
  )}">Email me</a><a class="btn ghost" href="/#work">See all ${projects.length} projects</a></div>`;
}

function servicePageHtml(sp: ServicePage) {
  const url = pageUrl(sp.slug);
  const matched = projects.filter(sp.match);
  const pageFaqs = sp.faqQuestions
    .map((q) => faqs.find((f) => f.question === q))
    .filter((f): f is (typeof faqs)[number] => !!f);
  if (pageFaqs.length !== sp.faqQuestions.length) {
    throw new Error(`servicePages: a FAQ question on /services/${sp.slug}/ is not in src/data.ts`);
  }

  const projectCards = matched
    .map((p) => {
      const links = [
        p.webUrl && `<a href="${esc(p.webUrl)}" rel="noopener">${esc(shortName(p.title))} website</a>`,
        p.appStoreUrl && `<a href="${esc(p.appStoreUrl)}" rel="noopener">${esc(shortName(p.title))} on the App Store</a>`,
        p.playStoreUrl && `<a href="${esc(p.playStoreUrl)}" rel="noopener">${esc(shortName(p.title))} on Google Play</a>`,
      ]
        .filter(Boolean)
        .join(' · ');
      return `<article class="card"><h3>${esc(p.title)}</h3><p class="meta">${esc(p.category)}${
        p.platforms?.length ? ` · ${esc(p.platforms.join(', '))}` : ''
      }</p><p>${esc(p.description)}</p><p class="tech">Tech: ${esc(p.technologies.join(', '))}</p>${
        links ? `<p class="links">${links}</p>` : ''
      }</article>`;
    })
    .join('\n');

  const others = servicePages
    .filter((o) => o.slug !== sp.slug)
    .map((o) => `<li><a href="/services/${o.slug}/">${esc(o.label)}</a></li>`)
    .join('');

  const body = `
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/services/">Services</a> › ${esc(sp.label)}</nav>
<div class="lead">
<h1>${esc(sp.h1)}</h1>
${sp.intro.map((p) => `<p>${esc(p)}</p>`).join('\n')}
</div>
${ctaHtml()}
<section><h2>What I build</h2><ul class="offers">${sp.offers.map((o) => `<li>${esc(o)}</li>`).join('')}</ul></section>
<section><h2>Client projects (${matched.length})</h2><div class="projects">${projectCards}</div></section>
<section class="faq"><h2>Questions</h2>${pageFaqs
    .map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`)
    .join('\n')}</section>
<section><h2>Start a project</h2><p>Tell me what you want to build and I will reply with how I would approach it, the timeline and a quote.</p>${ctaHtml()}</section>
<section><h2>Other services</h2><ul class="related">${others}</ul></section>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: sp.title,
        description: sp.description,
        inLanguage: 'en',
        isPartOf: { '@id': `${URL}#website` },
        about: { '@id': `${url}#service` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: sp.h1,
        serviceType: sp.serviceType,
        description: sp.description,
        url,
        provider: personRef,
        areaServed: ['Pakistan', 'United Arab Emirates', 'United States', 'Europe', 'Worldwide'],
      },
      { ...breadcrumb([
        { name: 'Home', url: URL },
        { name: 'Services', url: `${SITE}/services/` },
        { name: sp.label, url },
      ]), '@id': `${url}#breadcrumb` },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: pageFaqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  };

  return pageShell({ title: sp.title, description: sp.description, url, jsonLd, body });
}

function servicesHubHtml() {
  const url = `${SITE}/services/`;
  const title = `Services | ${personalInfo.name}, App & Full Stack Developer`;
  const description =
    'Mobile app, React Native, Laravel, e-commerce, delivery app and real estate CRM development by Abdul Haseeb, a full stack developer in Karachi, Pakistan.';
  const cards = servicePages
    .map(
      (sp) =>
        `<article class="card"><h2 style="font-size:20px;margin:0 0 6px"><a href="/services/${sp.slug}/">${esc(
          sp.h1,
        )}</a></h2><p style="margin:0">${esc(sp.description)}</p></article>`,
    )
    .join('\n');
  const body = `
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › Services</nav>
<div class="lead">
<h1>App and web development services</h1>
<p>${esc(personalInfo.summary)}</p>
</div>
${ctaHtml()}
<section class="projects">${cards}</section>`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: { '@id': `${URL}#website` },
        about: { '@id': `${URL}#person` },
      },
      breadcrumb([
        { name: 'Home', url: URL },
        { name: 'Services', url },
      ]),
    ],
  };
  return pageShell({ title, description, url, jsonLd, body });
}

/**
 * Sitemap dates. Google only trusts lastmod when it matches real changes, so these are set by hand:
 * change them when the page's content changes, not on every deploy. Service pages carry their own
 * `updated` date in src/seo/servicePages.ts.
 */
const HOME_UPDATED = '2026-12-22';
const SERVICES_HUB_UPDATED = '2026-12-11';

function sitemap() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${URL}</loc>
    <lastmod>${HOME_UPDATED}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
    <image:image><image:loc>${SITE}/profile.jpeg</image:loc></image:image>
    <image:image><image:loc>${OG_IMAGE}</image:loc></image:image>
  </url>
  <url>
    <loc>${SITE}/services/</loc>
    <lastmod>${SERVICES_HUB_UPDATED}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
${servicePages
  .map(
    (sp) => `  <url>
    <loc>${pageUrl(sp.slug)}</loc>
    <lastmod>${sp.updated}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
}

export default function seoPlugin(): Plugin {
  return {
    name: 'portfolio-seo',
    transformIndexHtml(html) {
      return html
        .replace('<!--SEO_JSON_LD-->', `<script type="application/ld+json">\n${jsonLd()}\n    </script>`)
        .replace('<div id="root"></div>', `<div id="root">${staticHtml()}\n    </div>`);
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'services/index.html', source: servicesHubHtml() });
      for (const sp of servicePages) {
        this.emitFile({ type: 'asset', fileName: `services/${sp.slug}/index.html`, source: servicePageHtml(sp) });
      }
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llmsTxt() });
      this.emitFile({ type: 'asset', fileName: 'llms-full.txt', source: llmsFullTxt() });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() });
    },
  };
}
