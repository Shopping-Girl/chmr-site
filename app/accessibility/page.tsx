import type { Metadata } from 'next';
import { SimpleMailForm } from '@/components/simple-mail-form';
import { station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Accessibility',
  description: "CHMR-FM's accessibility commitment for chmr.ca, and how to report a problem.",
};

/**
 * Draft — pending review by the station. Written against WCAG 2.1 AA and the
 * Accessible Canada Act per CHMR_website_brief.md §13. A dedicated route
 * rather than a generic content/pages/*.md file because it needs the real
 * feedback form below, which the brief requires to work anonymously (§9) —
 * the same honeypot + mailto pattern as the story-tip form.
 */
export default function AccessibilityPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="page-title">Accessibility</h1>

      <div className="callout mt-6">
        <p className="text-[15px]">
          <strong>Draft — pending review by the station.</strong> This page states a real
          commitment and checks that are actually implemented on this site, but has not been
          formally signed off.
        </p>
      </div>

      <div className="prose mt-10">
        <h2>Our commitment</h2>
        <p>
          This site is built to meet <strong>WCAG 2.1 Level AA</strong>. In practice that means:
        </p>
        <ul>
          <li>Every colour pairing on the site is checked for contrast.</li>
          <li>
            Nothing depends on colour alone — the live indicator, schedule categories and form
            errors all carry text or icons alongside colour.
          </li>
          <li>Every interactive element has a visible focus outline; we never remove it.</li>
          <li>The whole site works by keyboard alone, in a sensible tab order.</li>
          <li>Every meaningful image has alt text; decorative images are marked so screen readers skip them.</li>
          <li>Audio controls are real, labelled buttons with visible duration.</li>
          <li>Nothing autoplays, and there are no auto-advancing carousels anywhere on the site.</li>
          <li>The layout holds together at 200% browser zoom.</li>
          <li>Form labels stay visible above their fields; errors are described in words.</li>
          <li>The schedule — the page people search for most — renders without JavaScript.</li>
        </ul>

        <h2>What isn&apos;t finished yet</h2>
        <p>
          Transcripts for audio content are starting with Open Door and news, and will expand from
          there. The <strong>Accessible Canada Act</strong> applies to CHMR because it holds a CRTC
          licence. Having fewer than 10 employees exempts the station from some ACA obligations,
          but only once CRTC Form 860 is filed — an organizational step for the station, not a
          website one.
        </p>
      </div>

      <div className="mt-12 border-t border-line pt-10">
        <h2 className="headline">Report a problem</h2>
        <p className="mt-2 text-[15px] text-grey">
          If something on this site doesn&apos;t work for you, we want to know. You can stay
          anonymous — just leave name and email blank.
        </p>
        <div className="mt-6">
          <SimpleMailForm
            toEmail={station.roles.stationManager.email}
            subject="Accessibility feedback — chmr.ca"
            submitLabel="Send feedback"
          />
        </div>
      </div>
    </div>
  );
}
