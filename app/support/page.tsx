import type { Metadata } from 'next';
import { SupportComingSoon } from '@/components/support-coming-soon';
import { supportSectionLive } from '@/lib/config';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { membershipLink, station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Become a member',
  description:
    'Membership at CHMR-FM 93.5 — $5 a month or $25 a year, free for MUN undergraduates and anyone unwaged.',
};

/**
 * Tier structure, prices, benefits and FAQ answers are the station's own
 * decision — this page renders them, it doesn't infer them.
 *
 * Prices, and where they came from:
 *   • $25 annual and $5/month sustaining — set by the station, July 2026. The
 *     old site said $20 annual; every place the site states a price has been
 *     moved to $25, including the two archive pages, via the override list in
 *     tools/extract-pages.mjs. Anything printed off-site still says $20 until
 *     the station reprints it.
 *   • $20 one-time training — unchanged, still verbatim from
 *     content/pages/volunteer.md and join-a-team.md. Deliberately not moved to
 *     $25: the instruction was to change the membership fee.
 *   • MUN undergraduates free via the media levy — verbatim from the archive.
 *   • Programmer sponsorship commission — content/pages/advertising.md confirms
 *     volunteers "earn a commission based on advertising they acquire for their
 *     programs" but states no rate; the 40% figure came with the design and
 *     still needs the station manager's sign-off before launch.
 *
 * Everything else in the benefit lists (sticker pack, newsletter, birthday
 * request, event invitations, the September–August term, the cancel and tax
 * answers) is new station policy that the archive does not cover.
 */

type Tier = {
  id: string;
  label: string;
  price: string;
  per?: string;
  sub?: string;
  benefits: string[];
  cta: { label: string; href: string };
  primary?: boolean;
  ribbon?: string;
  footnote?: string;
  note?: string;
};

/**
 * No payment processor is chosen yet (brief §17.3), so "Join now" degrades to
 * a pre-filled email rather than a button that goes nowhere — same pattern as
 * the donate page. Setting `membershipLink` in lib/config.ts switches it over.
 */
const JOIN_HREF =
  membershipLink ??
  `mailto:${station.roles.stationManager.email}?subject=${encodeURIComponent(
    'CHMR membership — $25 supporting member'
  )}&body=${encodeURIComponent(
    "I'd like to become a supporting member of CHMR-FM. Please let me know how to pay.\n\nName:\nMailing address (for the sticker pack):\n"
  )}`;

const UNWAGED_HREF = `mailto:${station.roles.stationManager.email}?subject=${encodeURIComponent(
  'CHMR membership — free unwaged membership'
)}&body=${encodeURIComponent(
  "I'd like to take up the free unwaged membership.\n\nName:\n"
)}`;

const MONTHLY_HREF =
  membershipLink ??
  `mailto:${station.roles.stationManager.email}?subject=${encodeURIComponent(
    'CHMR membership — monthly sustaining member'
  )}&body=${encodeURIComponent(
    "I'd like to become a monthly sustaining member of CHMR-FM. Please let me know how to set it up.\n\nAmount per month ($5 or $10):\nName:\nMailing address (for the sticker pack):\n"
  )}`;

/**
 * Three offers, on one axis.
 *
 * This was four cards — MUN undergraduate, Supporting, Programmer, Unwaged —
 * which read as a pricing ladder but wasn't one. Two unrelated questions were
 * being asked in a single row: *what you pay* (which depends on who you are)
 * and *what you get to do* (which depends on what you want). The format
 * implies more money buys more, while in fact both free cards outranked the
 * paid supporting tier — they could train and go on air. Hence "two free and
 * two at $20, it's odd".
 *
 * Eligibility is now a line inside each card plus one callout underneath, so
 * the cards only ever answer "what am I signing up for": give monthly, give
 * yearly, or go on air.
 *
 * An individual lifetime tier ($400) was built and removed the same day. The
 * blocker wasn't the price — it was that a perpetual obligation was being sold
 * through a mailto with no system of record, so in five years nobody could
 * answer "is this person a lifetime member?". Revisit once there's a processor
 * and a membership record, ideally attached to a purpose rather than standing
 * in a pricing grid.
 */
const TIERS: Tier[] = [
  {
    id: 'supporting',
    label: 'Supporting member',
    price: '$25',
    per: '/year',
    sub: 'free if you are a MUN undergraduate or unwaged',
    benefits: [
      'Your name on our supporters page',
      'Your name read out on air to thank you',
      'CHMR sticker pack in the post',
      "Members' newsletter, so you hear things first",
      'Invitations to station events and live sessions',
      'A song request played on air on your birthday',
    ],
    cta: { label: 'Join now', href: JOIN_HREF },
    footnote: 'Anyone can join. You do not need to be a student or a volunteer.',
  },
  {
    // Featured, and in the middle of three: monthly is worth more to a station
    // that budgets a year ahead than the same money given once. Its extras
    // deliberately escalate benefits the yearly tier already has — a request
    // any month instead of one birthday, priority on tickets instead of an
    // invitation — rather than inventing new categories to administer.
    id: 'monthly',
    label: 'Monthly sustaining',
    price: '$5',
    per: '/month',
    sub: 'or $10 a month if you can — free if you are a MUN undergraduate or unwaged',
    ribbon: 'Most impact',
    primary: true,
    benefits: [
      'Everything a supporting member gets',
      'A song request played on air any month, not just your birthday',
      'First pick of tickets to station events',
      'A studio tour, and an open invitation to drop by',
      'Renews itself — no reminders, and you can stop any time',
    ],
    cta: { label: 'Give monthly', href: MONTHLY_HREF },
    footnote: 'The most useful thing you can do for a station that plans a year ahead.',
  },
  {
    id: 'programmer',
    label: 'Programmer',
    price: '$25',
    per: '/year',
    sub: 'plus $20 one-time training — both free if you are a MUN undergraduate or unwaged',
    benefits: [
      'Everything a supporting member gets',
      'Training, then your own weekly show',
      'Studio and production booking',
      '40% commission on any sponsorship you bring to your show',
    ],
    cta: { label: 'Apply for a slot', href: '/get-involved/host-a-show' },
    footnote: 'No previous radio experience needed. Training takes an afternoon.',
  },
];

const FAQ = [
  {
    q: 'Do I have to volunteer?',
    a: 'No. Most members never come near the studio. Supporting the station is enough.',
  },
  {
    q: "Do I have to live in St. John's?",
    a: 'No. We stream worldwide and we have members who have not lived here in years.',
  },
  {
    q: 'Can I join without my name being public?',
    a: 'Yes. The supporters page is opt-in and defaults to off.',
  },
  {
    q: 'Can I get a tax receipt?',
    a: 'No. CHMR is not a registered charity, so we cannot issue tax receipts — for membership or for donations. Membership is a fee rather than a gift in any case.',
  },
  {
    q: 'What if I want to cancel?',
    a: 'Email us and it stops. No forms, no phone call.',
  },
];

function TierCard({ tier }: { tier: Tier }) {
  return (
    <div
      className={
        'relative flex h-full flex-col rounded-[4px] bg-white p-5 ' +
        (tier.primary ? 'border-2 border-maroon shadow-sm' : 'border border-line')
      }
    >
      {tier.ribbon && (
        <span className="tag tag-station absolute -top-[11px] left-4">{tier.ribbon}</span>
      )}

      <p className="eyebrow tracking-[.13em] text-grey">{tier.label}</p>

      <p className="mt-2.5 flex items-baseline gap-0.5">
        <span className="text-[34px] leading-none font-extrabold tracking-tight text-maroon">
          {tier.price}
        </span>
        {tier.per && <span className="text-[13px] font-semibold text-grey">{tier.per}</span>}
      </p>
      {tier.sub && <p className="mt-1.5 text-[12.5px] text-grey">{tier.sub}</p>}

      <ul className="mt-4 flex-1 divide-y divide-line border-t border-line">
        {tier.benefits.map((benefit) => (
          <li key={benefit} className="flex gap-2 py-2.5 text-[13px] leading-[1.45]">
            <Check className="mt-[3px] size-3 shrink-0 text-maroon" strokeWidth={3} aria-hidden />
            <span>{benefit}</span>
          </li>
        ))}
      </ul>

      {tier.note && (
        <p className="mt-4 rounded-r-[3px] border-l-[2.5px] border-maroon bg-surface-lt px-3.5 py-3 text-[12.5px] leading-[1.45] text-grey">
          {tier.note}
        </p>
      )}

      <div className="mt-5">
        <Button
          asChild
          size="sm"
          variant={tier.primary ? 'default' : 'outline'}
          className="w-full"
        >
          {tier.cta.href.startsWith('mailto:') ? (
            <a href={tier.cta.href}>{tier.cta.label}</a>
          ) : (
            <Link href={tier.cta.href}>{tier.cta.label}</Link>
          )}
        </Button>
        {tier.footnote && <p className="mt-2.5 text-[12px] text-grey">{tier.footnote}</p>}
      </div>
    </div>
  );
}

export default function MembershipPage() {
  // Section switched off — see supportSectionLive in lib/config.ts.
  if (!supportSectionLive) {
    return <SupportComingSoon title={"Become a member"} blurb={"Membership is how people who love CHMR help keep it going."} />;
  }

  return (
    <div>
      <div className="mx-auto max-w-6xl px-4 pt-12 md:pt-16">
        <h1 className="page-title">Become a member</h1>
        <p className="lead mt-4 max-w-[46ch]">
          CHMR has been on the air since 1961 and is run almost entirely by volunteers. Membership
          is how people who love the station help keep it going, and it is how anyone who wants to
          be on air gets started.
        </p>
      </div>

      <section className="mt-10 bg-surface-lt py-12 md:py-14">
        <div className="mx-auto max-w-5xl px-4">
          <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TIERS.map((tier) => (
              <TierCard key={tier.id} tier={tier} />
            ))}
          </div>

          {/* The two free routes. These were cards of their own, which put
              eligibility in competition with the offer and made the row read
              as "two free, two paid". They belong here: same information,
              stated once, for both memberships above. */}
          <div className="callout mt-6">
            <p className="text-[15px]">
              <strong>If money is the only thing standing between you and CHMR, it should not
              be.</strong>{' '}
              MUN undergraduates are already members from the day they enrol — the media levy you
              pay with tuition covers it. Anyone unwaged can have the same membership free, with no
              proof required and no questions asked. We are not here to judge anyone&apos;s
              situation.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button asChild size="sm" variant="outline">
                <a href={UNWAGED_HREF}>Request a free membership</a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/get-involved/host-a-show">I&apos;m a MUN undergraduate</Link>
              </Button>
            </div>
          </div>

          {/* "Bigger impact → give monthly" is now the middle card, so this
              strip covers the other case: someone who wants to give but not
              sign up for anything. */}
          <div className="mt-6 flex flex-col gap-3 rounded-[4px] border border-line bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[15px]">
              <strong>Would rather not sign up for anything?</strong> A one-time donation of any
              amount helps just as much.
            </p>
            <Button asChild size="sm" variant="outline" className="shrink-0">
              <Link href="/support/donate">Give once</Link>
            </Button>
          </div>

          <p className="caption mt-6 text-[12.5px]">
            Annual membership runs September to August. We will remind you before it renews, and
            you can cancel at any time. Monthly giving renews itself and you can stop it whenever
            you like.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2 md:gap-14">
        <div>
          <p className="section-label">What your $25 actually does</p>
          <p className="mt-5 text-[15px] leading-[1.62]">
            We are not going to pretend twenty-five dollars saves a radio station. What it does is
            tell us how many people out there think this is worth having, which is the number we
            take to funders, to the university and to the businesses we ask for sponsorship.
          </p>
          <p className="mt-4 text-[15px] leading-[1.62]">
            A hundred members is a different conversation from ten. That is genuinely most of what
            membership is for, and it is why we would rather have your name than your money.
          </p>
        </div>

        <div>
          <p className="section-label">Questions people ask</p>
          <dl className="mt-5 divide-y divide-line border-b border-line">
            {FAQ.map((item) => (
              <div key={item.q} className="py-3.5 first:pt-0">
                <dt className="text-[14.5px] font-bold">{item.q}</dt>
                <dd className="mt-1 text-[13.5px] leading-[1.5] text-grey">{item.a}</dd>
              </div>
            ))}
          </dl>
          <p className="caption mt-4">
            Members who agree to be named appear on the{' '}
            <Link href="/support/supporters" className="text-maroon underline underline-offset-4">
              supporters page
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
