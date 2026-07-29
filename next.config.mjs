import { readFileSync } from 'node:fs';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // TypeScript 7 ships a native compiler without the legacy compiler API that
  // Next reaches for by default; type-check through the CLI instead.
  experimental: { useTypeScriptCli: true },

  // Every old Weebly URL ended in .html. Keep them alive so bookmarks, inbound
  // links and search results survive the move. Pages that no longer exist
  // (scratch pages, empty show stubs) fall through to the 404.
  async redirects() {
    const moved = {
      '/index.html': '/',
      '/old-home.html': '/',
      '/draft.html': '/',
      '/test.html': '/',
      '/test1.html': '/',
      '/hide.html': '/',
      '/hide-all-the-shows.html': '/',
      '/product.html': '/',
      // Note: the brief's own redirect table (§11) lists /friday.html both as
      // a stray leftover (→ /) and as the Friday schedule day page. The day
      // page is the sensible, consistent-with-every-other-weekday reading —
      // see the day-pages block below, which wins.

      // About family — CHMR_website_brief.md §11 redirect map.
      '/about.html': '/about',
      '/about1.html': '/about',
      '/our-team.html': '/about/team',
      '/chmr-alumni-community.html': '/about/alumni',
      '/news.html': '/about/news-department',

      '/contact.html': '/contact',

      // Get Involved — restructured under /get-involved/*.
      '/volunteer.html': '/get-involved/volunteer',
      '/become-part-of-a-team.html': '/get-involved/volunteer',
      '/submit-your-music.html': '/get-involved/submit-music',
      '/previos-sybmit.html': '/get-involved/submit-music',
      '/8203digital-submissions.html': '/get-involved/submit-music',
      '/events.html': '/get-involved/events',

      // Member resources — no dedicated /members portal yet (brief phase 4);
      // /about/policies is the closest built equivalent for now.
      '/member-resources.html': '/about/policies',
      '/member-resources1.html': '/about/policies',
      '/for-members.html': '/about/policies',

      // Support — restructured under /support/*.
      '/donate.html': '/support/donate',
      '/advertising.html': '/support/sponsor',

      // Listen / schedule. The /listen page was deleted at the station's
      // request — the stream lives in the header button and the player bar on
      // every page, so these land on the homepage, where the on-air block is.
      '/listen-live.html': '/',
      '/player.html': '/',
      '/player1.html': '/',
      '/listen': '/',
      '/full-schedule.html': '/schedule',
      '/full-schedule1.html': '/schedule',
      '/mixed-bag.html': '/schedule', // Mixed Bag is unclaimed time, not a programme.
      '/monday.html': '/schedule/monday',
      '/tuesday.html': '/schedule/tuesday',
      '/wednesday.html': '/schedule/wednesday',
      '/thursday.html': '/schedule/thursday',
      '/friday.html': '/schedule/friday',
      '/saturday.html': '/schedule/saturday',
      '/sunday.html': '/schedule/sunday',

      '/shows.html': '/shows',
      '/open-door.html': '/open-door',

      // Old Weebly store's only live product was a donation.
      '/store/c1/Featured_Products.html': '/support/donate',

      // Three URLs, one show (brief §11).
      '/jazzpizazz.html': '/shows/jazz-pizzazz',
      '/jazz-pizzazz.html': '/shows/jazz-pizzazz',
      '/jazzpizazz-163537.html': '/shows/jazz-pizzazz',
    };

    // ~40 individual show pages, one to one — CHMR_website_brief.md §11.
    // Generated from the real show list rather than hand-maintained, so a
    // show rename only needs its slug updated in one place.
    try {
      const shows = JSON.parse(readFileSync(new URL('./content/shows.json', import.meta.url), 'utf8'));
      for (const show of shows) {
        const oldPath = `/${show.slug}.html`;
        if (!moved[oldPath]) moved[oldPath] = `/shows/${show.slug}`;
      }
    } catch {
      // content/shows.json is committed and should always be present; if it's
      // ever missing, fall back to the hand-written map above rather than
      // failing the whole build over show redirects.
    }

    return [
      ...Object.entries(moved).map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      })),
      {
        source: '/store/:path*',
        destination: '/support/donate',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
