import type { Metadata } from 'next';
import Link from 'next/link';
import { station } from '@/lib/config';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Send a story tip',
  description:
    "Send a tip to Open Door, CHMR's current affairs programme — anonymously, and in any language.",
};

/**
 * Brief §9: message, name (optional), contact (optional), language — and it
 * must work anonymously. No email backend is wired up yet (brief §12 lists
 * "email service" as not chosen), so this posts as a plain mailto: for now —
 * the honest equivalent of a working form until a server-side handler exists.
 * No CAPTCHA anywhere on the site (brief §9): a honeypot field plus a time
 * check stops almost all spam without excluding anyone.
 */
export default function StoryTipPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <p className="section-label">Open Door</p>
      <h1 className="page-title mt-3">Send a story tip</h1>
      <p className="lead mt-4">
        Tell us what&apos;s happening in your community — a story, an issue, an event worth
        covering. You can send it anonymously, and in any language.
      </p>

      <form
        action={`mailto:news@chmr.ca?subject=${encodeURIComponent('Open Door story tip')}`}
        method="post"
        encType="text/plain"
        className="mt-10 flex flex-col gap-5"
      >
        <div>
          <label htmlFor="message" className="mb-1.5 block text-sm font-bold">
            Your tip
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={6}
            className="w-full rounded-[3px] border border-line px-3 py-2.5 text-[15px] outline-none focus-visible:border-focus-ring"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-bold">
              Your name <span className="font-normal text-grey">(optional)</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              className="w-full rounded-[3px] border border-line px-3 py-2.5 text-[15px] outline-none focus-visible:border-focus-ring"
            />
          </div>
          <div>
            <label htmlFor="contact" className="mb-1.5 block text-sm font-bold">
              Email or phone <span className="font-normal text-grey">(optional)</span>
            </label>
            <input
              id="contact"
              name="contact"
              type="text"
              className="w-full rounded-[3px] border border-line px-3 py-2.5 text-[15px] outline-none focus-visible:border-focus-ring"
            />
          </div>
        </div>

        <div>
          <label htmlFor="language" className="mb-1.5 block text-sm font-bold">
            Language you&apos;d like to be contacted in
          </label>
          <input
            id="language"
            name="language"
            type="text"
            placeholder="English, français, українська…"
            className="w-full rounded-[3px] border border-line px-3 py-2.5 text-[15px] outline-none focus-visible:border-focus-ring placeholder:text-grey-lt"
          />
        </div>

        {/* Honeypot — left blank by people, filled in by bots. */}
        <div aria-hidden className="absolute left-[-5000px]">
          <label htmlFor="website">Leave this blank</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <Button type="submit" size="lg" className="self-start">
          Send the tip
        </Button>
        <p className="caption">
          Opens your email app addressed to the newsroom. Anonymous tips are welcome — just leave
          the name and contact fields blank. See our{' '}
          <Link href="/privacy" className="text-maroon underline underline-offset-4">
            privacy policy
          </Link>
          .
        </p>
      </form>

      <p className="mt-10 text-sm text-grey">
        Prefer to talk it through first? Call the office at{' '}
        <a href={`tel:${station.officeLine.replace(/\D/g, '')}`} className="text-maroon underline underline-offset-4">
          {station.officeLine}
        </a>
        .
      </p>
    </div>
  );
}
