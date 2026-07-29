/** Station-wide configuration. */

export const station = {
  name: 'CHMR-FM',
  frequency: '93.5',
  tagline: "Newfoundland's Only Alternative",
  description: "Campus and community radio from Memorial University of Newfoundland, St. John's.",
  url: 'https://www.chmr.ca',
  requestLine: '(709) 864-7935',
  officeLine: '(709) 864-4777',
  address: {
    street: '1 Arctic Ave, Floor 1',
    institution: 'Memorial University',
    city: "St. John's, NL",
    postal: 'A1B 0P4',
  },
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

type NavLink = { label: string; href: string };
type NavItem = NavLink & { children?: NavLink[] };

/**
 * Navigation. The old site had five top-level items whose links were literally
 * `http://#join`, `http://##community` and so on — broken hrefs papered over with a
 * `pointer-events: none` stylesheet. Every entry here resolves to a real page.
 */
export const nav: NavItem[] = [
  { label: 'Shows', href: '/shows' },
  { label: 'Schedule', href: '/schedule' },
  { label: 'Events', href: '/events' },
  { label: 'About', href: '/about', children: [
    { label: 'About CHMR', href: '/about' },
    { label: 'Alumni Community', href: '/alumni' },
    { label: 'News', href: '/news' },
  ]},
  { label: 'Get Involved', href: '/volunteer', children: [
    { label: 'Volunteer', href: '/volunteer' },
    { label: 'Join a Team', href: '/join-a-team' },
    { label: 'Open Door', href: '/open-door' },
    { label: 'Submit Your Music', href: '/submit-your-music' },
    { label: 'Digital Submissions', href: '/digital-submissions' },
    { label: 'Member Resources', href: '/member-resources' },
  ]},
  { label: 'Support', href: '/donate', children: [
    { label: 'Donate', href: '/donate' },
    { label: 'Advertising', href: '/advertising' },
  ]},
  { label: 'Contact', href: '/contact' },
];

export const externalLinks = {
  facebook: 'https://www.facebook.com/chmrnews/',
  booking: 'https://chmr.roomzilla.me/home/schedule',
  ncra: 'https://www.ncra.ca',
  mun: 'https://www.mun.ca',
} as const;
