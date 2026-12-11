// Tells Bing and the other IndexNow search engines (Bing results feed ChatGPT search and Copilot)
// that the site changed, so pages are re-crawled within hours instead of weeks.
// Runs automatically after each Vercel production deploy (.github/workflows/indexnow.yml),
// or by hand:  npm run indexnow
// Every URL in the live sitemap.xml is submitted, plus llms.txt and llms-full.txt.
// The key file public/5e918a1a7b15562d8448896888bd189b.txt must be live on the site for this to work.
const SITE = (process.env.SITE_URL || 'https://abdul-haseeb-portfolio-eta.vercel.app').replace(/\/$/, '');
const KEY = '5e918a1a7b15562d8448896888bd189b';

const sitemap = await fetch(`${SITE}/sitemap.xml`).then((r) => {
  if (!r.ok) throw new Error(`sitemap.xml: ${r.status}`);
  return r.text();
});
const fromSitemap = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => m[1].trim())
  .filter((u) => !/\.(jpe?g|png|webp|svg)$/i.test(u));
const urlList = [...new Set([...fromSitemap, `${SITE}/llms.txt`, `${SITE}/llms-full.txt`])];

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(SITE).host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList,
  }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} (${urlList.length} URLs)`);
if (res.status >= 400) process.exit(1);
