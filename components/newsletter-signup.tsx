import { Button } from '@/components/ui/button';

/**
 * Mailchimp signup, carried over from the old site's footer.
 * IDs taken from the archived Weebly markup — the list itself is unchanged, so
 * existing subscribers and automations keep working.
 */
const MAILCHIMP_ACTION =
  'https://chmr.us17.list-manage.com/subscribe/post?u=43f866d85a656e6bdb6f9ab21&id=cda31aa75e&f_id=00efc3e1f0';

export function NewsletterSignup() {
  return (
    <form action={MAILCHIMP_ACTION} method="post" target="_blank" className="max-w-sm">
      <h2 className="text-sm font-semibold">Newsletter</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Station news and show updates, occasionally.
      </p>
      <div className="mt-3 flex gap-2">
        <label htmlFor="mce-EMAIL" className="sr-only">
          Email address
        </label>
        <input
          type="email"
          name="EMAIL"
          id="mce-EMAIL"
          required
          placeholder="you@example.com"
          className="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
    </form>
  );
}
