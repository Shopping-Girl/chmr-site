import { Button } from '@/components/ui/button';

/**
 * A plain, anonymous-friendly message form that opens a pre-filled email —
 * the same pattern as the story-tip form (brief §9: "no CAPTCHA... a
 * honeypot field and a time check stop almost all spam"; "every submission
 * sends a copy to the submitter" is satisfied here by the visitor's own email
 * client, since it's their outbox). Shared by /contact and /accessibility.
 */
export function SimpleMailForm({
  toEmail,
  subject,
  submitLabel = 'Send',
  note,
}: {
  toEmail: string;
  subject: string;
  submitLabel?: string;
  note?: string;
}) {
  return (
    <form
      action={`mailto:${toEmail}?subject=${encodeURIComponent(subject)}`}
      method="post"
      encType="text/plain"
      className="flex flex-col gap-5"
    >
      <div>
        <label htmlFor="mf-message" className="mb-1.5 block text-sm font-bold">
          Message
        </label>
        <textarea
          id="mf-message"
          name="message"
          required
          rows={5}
          className="w-full rounded-[3px] border border-line px-3 py-2.5 text-[15px] outline-none focus-visible:border-focus-ring"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="mf-name" className="mb-1.5 block text-sm font-bold">
            Name <span className="font-normal text-grey">(optional)</span>
          </label>
          <input
            id="mf-name"
            name="name"
            type="text"
            className="w-full rounded-[3px] border border-line px-3 py-2.5 text-[15px] outline-none focus-visible:border-focus-ring"
          />
        </div>
        <div>
          <label htmlFor="mf-contact" className="mb-1.5 block text-sm font-bold">
            Email <span className="font-normal text-grey">(optional)</span>
          </label>
          <input
            id="mf-contact"
            name="contact"
            type="email"
            className="w-full rounded-[3px] border border-line px-3 py-2.5 text-[15px] outline-none focus-visible:border-focus-ring"
          />
        </div>
      </div>

      {/* Honeypot — left blank by people, filled in by bots. */}
      <div aria-hidden className="absolute left-[-5000px]">
        <label htmlFor="mf-website">Leave this blank</label>
        <input id="mf-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Button type="submit" className="self-start">
        {submitLabel}
      </Button>
      <p className="caption">
        {note ?? 'Opens your email app, addressed for you. You can leave name and email blank to stay anonymous.'}
      </p>
    </form>
  );
}
