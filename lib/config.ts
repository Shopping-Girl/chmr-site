/** Station-wide configuration. */

export const station = {
  name: 'CHMR-FM',
  frequency: '93.5',
  tagline: "Newfoundland's Only Alternative",
  description: "Campus and community radio from Memorial University of Newfoundland, St. John's.",
  url: 'https://www.chmr.ca',
  requestLine: '(709) 864-7935',
  officeLine: '(709) 864-4777',
  generalEmail: 'chmr@mun.ca',
  /**
   * Director emails as actually printed on the live chmr.ca/contact page
   * (content/pages/contact.md, captured 28–29 July 2026) — capture/ is this
   * repo's source of truth (Knowledge.MD §2). The station's own content
   * workbook lists different-looking @chmr.ca aliases for these same roles
   * and claims they're "as printed on chmr.ca/contact", which the capture
   * contradicts; until the station confirms which is current, these use what
   * is actually live rather than the workbook's aliases, to avoid misdirecting
   * volunteer applications and story tips.
   */
  roles: {
    stationManager: { name: 'Rhea Rollmann', email: 'chmrpd@gmail.com' },
    programDirector: { name: 'Rhea Rollmann', email: 'chmrpd@gmail.com' },
    newsDirector: { name: 'Colleen Power', email: 'chmrnewsdirector@gmail.com' },
    musicDirector: { name: null as string | null, email: 'chmrmusicdirector@gmail.com' },
    technicalDirector: { name: 'Kody Gardner', email: 'kody.gardner@boir.ca' },
    openDoorHost: { name: 'Katarina Gavrilyuk', email: 'katarina.chmr@gmail.com' },
  },
  studioAddress: {
    street: '1 Arctic Ave, Floor 1',
    institution: 'Memorial University',
    city: "St. John's, NL",
    postal: 'A1B 0P4',
  },
  mailingAddress: {
    lines: ['CHMR-FM', 'Box A-119', 'Memorial University of Newfoundland'],
    city: "St. John's, NL",
    postal: 'A1C 5S7',
  },
  trainingRoom: 'Room UC-2009, University Centre, MUN campus',
  coordinates: { lat: 47.572691, lng: -52.734642 },
} as const;

/**
 * The live stream.
 *
 * The station's Icecast server has no HTTPS endpoint yet (see StreamAddress.MD).
 * Browsers block insecure audio inside a secure page, so until an https:// URL
 * exists the player falls back to opening the stream in a new tab — which works,
 * because navigating away is exempt from mixed-content rules.
 *
 * To switch the in-page player on, set NEXT_PUBLIC_STREAM_URL to the https URL.
 * No code change required.
 */
export const streamUrl =
  process.env.NEXT_PUBLIC_STREAM_URL ?? 'http://192.99.14.49:9005/live128';

export const streamIsSecure = streamUrl.startsWith('https://');

/** Where the site's own copy of the schedule sheet lives, for the "source" link. */
export const scheduleSourceNote =
  'Maintained by station volunteers in a shared spreadsheet and published here automatically.';

/**
 * Stand-in for the future Settings content record (CHMR_website_brief.md §5).
 * `newsBandEnabled` is the switch that turns the homepage news band on once
 * there is regular news output to put in it — flip it here until there is a
 * real settings admin to flip it from.
 */
export const settings = {
  newsBandEnabled: false,
};

/**
 * The one-time and monthly payment link for /support/donate. No processor has
 * been chosen yet (open question in the brief, §17.3), so this stays null and
 * the donate page falls back to "contact the station directly" — the same
 * config-flag pattern as `streamUrl` above. Setting it to a real checkout URL
 * (Stripe Payment Link, PayPal.Me, etc.) switches the real button on with no
 * code change.
 */
export const donationLink: string | null = null;

/**
 * Checkout link for a paid membership (/support). Same story as
 * `donationLink` above — no processor is chosen yet, so this stays null and
 * the "Join now" button falls back to a pre-filled email to the station
 * manager instead of a dead button. Set it to a real checkout URL to switch
 * the direct sign-up on with no code change.
 */
export const membershipLink: string | null = null;

/**
 * Master switch for the whole /support section — membership, donate, sponsor,
 * sponsors, supporters, shop.
 *
 * Off at the station's request (July 2026) until there's a way to actually
 * take money. Every one of those pages is built and still in the repo; each
 * one early-returns `<SupportComingSoon />` while this is false. Set it to
 * true to bring the section back with no other change.
 *
 * The header's Donate button was removed at the same time, so nothing in the
 * chrome points at a page that can't do anything yet.
 */
export const supportSectionLive = false;

/**
 * Same idea for two more sections the station switched off in July 2026 while
 * the rebuild is in progress. The real pages are built and untouched behind
 * these flags — flip to true to bring each back.
 *
 * `homepageLive` false swaps the full six-band homepage for a holding page:
 * what's on air right now, a note that the site is being rebuilt, and the
 * station's social links.
 */
export const eventsPageLive = false;
export const homepageLive = false;

type NavLink = { label: string; href: string };
type NavItem = NavLink & { children?: NavLink[] };

/**
 * Main navigation. The brief (§4) lists seven items including "Listen"; that
 * page was dropped at the station's request (July 2026) — the live stream is
 * reachable from the header button and the fixed player bar on every page, so
 * a nav item pointing at a page explaining how to listen was a step in the
 * way. Portal lives at /media-portal (not a subdomain, so it shares audience
 * and search ranking).
 */
export const nav: NavItem[] = [
  { label: 'Shows', href: '/shows' },
  { label: 'Schedule', href: '/schedule' },
  { label: 'Open Door', href: '/open-door' },
  { label: 'Media Portal', href: '/media-portal' },
  {
    label: 'Get Involved',
    href: '/get-involved',
    children: [
      { label: 'Host a show', href: '/get-involved/host-a-show' },
      { label: 'Volunteer', href: '/get-involved/volunteer' },
      { label: 'Training', href: '/get-involved/training' },
      { label: 'Submit your music', href: '/get-involved/submit-music' },
      { label: 'Book a studio', href: '/get-involved/book-a-studio' },
      { label: 'Submit an event', href: '/get-involved/events' },
    ],
  },
  {
    label: 'Support',
    href: '/support',
    children: [
      { label: 'Become a member', href: '/support' },
      { label: 'Donate', href: '/support/donate' },
      { label: 'Sponsor us', href: '/support/sponsor' },
      { label: 'Current sponsors', href: '/support/sponsors' },
      { label: 'Supporters', href: '/support/supporters' },
    ],
  },
];

/** Footer columns — About, Listen, Get Involved, Support (brief §3). */
export const footerNav = {
  listen: [
    { label: 'Shows', href: '/shows' },
    { label: 'Schedule', href: '/schedule' },
    { label: 'Podcasts', href: '/listen/podcasts' },
  ],
  getInvolved: [
    { label: 'Become a programmer', href: '/get-involved/host-a-show' },
    { label: 'Volunteer', href: '/get-involved/volunteer' },
    { label: 'Write for the portal', href: '/media-portal' },
    { label: 'Submit your music', href: '/get-involved/submit-music' },
    { label: 'Book a studio', href: '/get-involved/book-a-studio' },
  ],
  support: [
    { label: 'Membership', href: '/support' },
    { label: 'Donate', href: '/support/donate' },
    { label: 'Sponsorship', href: '/support/sponsor' },
    { label: 'Merch', href: '/support/shop' },
  ],
  legal: [
    { label: 'Privacy', href: '/privacy' },
    { label: 'Cookies', href: '/cookies' },
    { label: 'Accessibility', href: '/accessibility' },
    { label: 'Terms', href: '/terms' },
  ],
} as const;

export const externalLinks = {
  facebook: 'https://www.facebook.com/chmrfm',
  /**
   * The station's Instagram. Null because the captured site never links one —
   * the single "Instagram" mention in the archive belongs to a show, not to
   * CHMR. Set it to a real URL and it appears on the holding homepage and
   * anywhere else that reads this; left null, nothing is rendered rather than
   * a guessed handle.
   */
  instagram: null as string | null,
  facebookNews: 'https://www.facebook.com/chmrnews/',
  twitter: 'https://twitter.com/chmrmunradio',
  booking: 'https://chmr.roomzilla.me/home/schedule',
  eventsCalendar: 'https://tockify.com/tkf2',
  submitEvent: 'https://tockify.com/tkf2/submitEvent/9d3367269f6a449aa2986d548481a418',
  trainingSignup: 'https://forms.gle/sDhS2HukpHTQmGnJ8',
  ncra: 'https://www.ncra.ca',
  mun: 'https://www.mun.ca',
} as const;
