import { servicePages } from '../seo/servicePages';

// Links to the static service pages (/services/<slug>/). They give each page an
// internal link from the homepage, which is what tells Google the pages matter.
export default function ServiceLinks() {
  return (
    <nav aria-labelledby="hire-for-h" className="border-t border-line">
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 py-8">
        <h2 id="hire-for-h" className="font-display text-[18px] font-semibold tracking-[-0.01em]">
          Hire me for
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {servicePages.map((sp) => (
            <li key={sp.slug}>
              <a
                href={`/services/${sp.slug}/`}
                className="press inline-flex rounded-full border border-line bg-sheet px-3.5 py-1.5 text-[14px] text-ink-2 hover:text-ink"
              >
                {sp.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
