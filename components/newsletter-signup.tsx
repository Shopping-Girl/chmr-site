import { Button } from '@/components/ui/button';

/**
 * Mailchimp signup, carried over from the old site's footer.
 * IDs taken from the archived Weebly markup — the list itself is unchanged, so
 * existing subscribers and automations keep working.
 *
 * CASL requires express consent for the newsletter (brief §13): an unticked
 * checkbox, not a pre-checked one, plus sender ID and a working unsubscribe —
 * Mailchimp's own footer supplies the unsubscribe link and mailing address.
 */
const MAILCHIMP_ACTION =
  'https://chmr.us17.list-manage.com/subscribe/post?u=43f866d85a656e6bdb6f9ab21&id=cda31aa75e&f_id=00efc3e1f0';

export function NewsletterSignup() {
  return (
    <form action={MAILCHIMP_ACTION} method="post" target="_blank" className="max-w-sm">
      <h2 className="eyebrow text-white">Newsletter</h2>
      <p className="mt-2 text-sm text-[#C9C9C9]">Station news and show updates, occasionally.</p>

      <label htmlFor="mce-EMAIL" className="mt-4 block text-xs font-bold text-[#C9C9C9]">
        Email address
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          type="email"
          name="EMAIL"
          id="mce-EMAIL"
          required
          className="h-9 min-w-0 flex-1 rounded-[3px] border border-[#3D3D3D] bg-[#221d16] px-3 text-sm text-white outline-none placeholder:text-[#8A8A8A]"
        />
        {/* Mailchimp's bot trap: real people never fill this in. */}
        <div aria-hidden className="absolute left-[-5000px]">
          <input
            type="text"
            name="b_43f866d85a656e6bdb6f9ab21_cda31aa75e"
            tabIndex={-1}
            defaultValue=""
          />
        </div>
        <Button type="submit" size="sm">
          Subscribe
        </Button>
      </div>

      <label className="mt-3 flex items-start gap-2 text-xs text-[#C9C9C9]">
        <input type="checkbox" required className="mt-0.5 size-3.5 shrink-0" />
        <span>
          I agree to receive emails from CHMR-FM. You can unsubscribe at any time — see our{' '}
          <a href="/privacy" className="underline hover:text-white">
            privacy policy
          </a>
          .
        </span>
      </label>
    </form>
  );
}
