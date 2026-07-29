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
      '/about.html': '/about',
      '/about1.html': '/about',
      '/old-home.html': '/',
      '/contact.html': '/contact',
      '/donate.html': '/donate',
      '/advertising.html': '/advertising',
      '/volunteer.html': '/volunteer',
      '/become-part-of-a-team.html': '/join-a-team',
      '/open-door.html': '/open-door',
      '/chmr-alumni-community.html': '/alumni',
      '/submit-your-music.html': '/submit-your-music',
      '/previos-sybmit.html': '/submit-your-music',
      '/8203digital-submissions.html': '/digital-submissions',
      '/member-resources.html': '/member-resources',
      '/member-resources1.html': '/member-resources',
      '/for-members.html': '/member-resources',
      '/events.html': '/events',
      '/news.html': '/news',
      '/shows.html': '/shows',
      '/full-schedule.html': '/schedule',
      '/full-schedule1.html': '/schedule',
      '/listen-live.html': '/schedule',
      '/player.html': '/schedule',
      '/player1.html': '/schedule',
      '/our-team.html': '/about',
      // Day pages became their own routes under the schedule.
      '/monday.html': '/schedule/monday',
      '/tuesday.html': '/schedule/tuesday',
      '/wednesday.html': '/schedule/wednesday',
      '/thursday.html': '/schedule/thursday',
      '/friday.html': '/schedule/friday',
      '/saturday.html': '/schedule/saturday',
      '/sunday.html': '/schedule/sunday',
    };

    return Object.entries(moved).map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
  },
};

export default nextConfig;
