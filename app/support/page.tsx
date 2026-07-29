import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { membershipLink, station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Become a member',
  description:
    'Membership at CHMR-FM 93.5 — free for MUN undergraduates and anyone unwaged, $20 a year for everyone else.',
};

/**
 * Tier structure, prices, benefits and FAQ answers are the station's own
 * decision (supplied as a page design, July 2026) — this page renders them,
 * it doesn't infer them. Two numbers come straight from the archive and
 * should not be edited casually:
 *
 *   • MUN undergraduates free / $20 one-time training / $20 annual membership
 *     — verbatim from content/pages/volunteer.md and join-a-team.md.
 *   • Programmer sponsorship commission — content/pages/advertising.md confirms
 *     volunteers "earn a commission based on advertising they acquire for their
 *     programs" but states no rate; the 40% figure below came with the design
 *     and still needs the station manager's sign-off before launch.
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
    'CHMR membership — $20 supporting member'
  )}&body=${encodeURIComponent(
    "I'd like to become a supporting member of CHMR-FM. Please let me know how to pay.\n\nName:\nMailing address (for the sticker pack):\n"
  )}`;

const UNWAGED_HREF = `mailto:${station.roles.stationManager.email}?subject=${encodeURIComponent(
  'CHMR membership — free unwaged membership'
)}&body=${encodeURIComponent(
  "I'd like to take up the free unwaged membership.\n\nName:\n"
)}`;

const TIERS: Tier[] = [
  {
    id: 'undergrad',
    label: 'MUN undergraduates',
    price: 'Free',
    sub: 'covered by your media levy',
    benefits: [
      'You are already a member from the day you enrol',
      'Train and get your own show',
      'Book the studios',
      'Everything a supporting member gets',
    ],
    cta: { label: 'Get started', href: '/get-involved/host-a-show' },
  },
  {
    id: 'supporting',
    label: 'Supporting member',
    price: '$20',
    per: '/year',
    ribbon: 'For listeners',
    primary: true,
    benefits: [
      'Your name on our supporters page',
      'A thank you read on air during the Sustainer Drive',
      'CHMR sticker pack in the post',
      "Members' newsletter, so you hear things first",
      'Invitations to station events and live sessions',
      'A song request played on air on your birthday',
    ],
    cta: { label: 'Join now', href: JOIN_HREF },
    footnote: 'Anyone can join. You do not need to be a student or a volunteer.',
  },
  {
    id: 'programmer',
    label: 'Programmer',
    price: '$20',
    per: '/year',
    sub: 'plus $20 one-time training',
    benefits: [
      'Everything a supporting member gets',
      'Training, then your own weekly show',
      'Studio and production booking',
      '40% commission on any sponsorship you bring to your show',
    ],
    cta: { label: 'Apply for a slot', href: '/get-involved/host-a-show' },
  },
  {
    id: 'unwaged',
    label: 'Unwaged',
    price: 'Free',
    benefits: [
      'Every benefit of a paid membership',
      'Train and get your own show',
      'No proof required, no questions asked',
    ],
    note: 'If money is the only thing standing between you and CHMR, it should not be. We are not here to judge anyone’s situation.',
    cta: { label: 'Request a free membership', href: UNWAGED_HREF },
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
    q: 'Is it a charitable donation?',
    a: 'Membership is a fee rather than a donation, so no receipt is issued for it.',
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
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TIERS.map((tier) => (
              <TierCard key={tier.id} tier={tier} />
            ))}
          </div>
          <p className="caption mt-6 text-[12.5px]">
            Membership runs September to August. We will remind you before it renews, and you can
            cancel at any time.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2 md:gap-14">
        <div>
          <p className="section-label">What your $20 actually does</p>
          <p className="mt-5 text-[15px] leading-[1.62]">
            We are not going to pretend twenty dollars saves a radio station. What it does is tell
            us how many people out there think this is worth having, which is the number we take to
            funders, to the university and to the businesses we ask for sponsorship.
          </p>
          <p className="mt-4 text-[15px] leading-[1.62]">
            A hundred members is a different conversation from ten. That is genuinely most of what
            membership is for, and it is why we would rather have your name than your money.
          </p>

          <div className="callout mt-7">
            <p className="font-bold">Want to give more than $20?</p>
            <p className="mt-1 text-[13.5px] text-grey">
              A one-time or monthly donation goes further and takes about thirty seconds.
            </p>
            <Button asChild size="sm" className="mt-4">
              <Link href="/support/donate">Donate instead</Link>
            </Button>
          </div>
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
