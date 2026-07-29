import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { externalLinks, station } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Training',
  description: 'CHMR volunteer training: what happens, and how to sign up. Room UC-2009.',
};

export default function TrainingPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="page-title">Training</h1>
      <p className="lead mt-4">
        Two kinds of session, depending on what you want to do — sign up ahead of time so we can
        size the room.
      </p>

      <div className="callout mt-8">
        <h2 className="card-title">Where</h2>
        <p className="mt-1 text-[15px]">{station.trainingRoom}.</p>
      </div>

      <div className="mt-8">
        <h2 className="headline">News department training</h2>
        <p className="mt-2 text-[15px] text-grey">
          A brief session covering reading, writing and reporting news, plus covering live
          campus events. Many volunteers read newsbreaks on air the same day.
        </p>
      </div>

      <div className="mt-8">
        <h2 className="headline">Show host training (3 hours)</h2>
        <p className="mt-2 text-[15px] text-grey">
          Class size is limited to 5 people per session, so registration is necessary. The first
          half covers in-house rules, policies and CRTC regulations for campus/community radio;
          the second half is hands-on with the equipment — our automation system for hosting
          live, or the recording software if you&apos;d rather pre-record. Afterwards you practice
          in the production room on your own schedule until you&apos;re confident, then get your
          own weekly timeslot.
        </p>
      </div>

      <Button asChild size="lg" className="mt-8">
        <a href={externalLinks.trainingSignup} target="_blank" rel="noreferrer">
          Sign up for training
        </a>
      </Button>

      <p className="mt-6 caption">
        Just show up 5–10 minutes early to complete a volunteer application — no seat reservation
        needed beyond signing up for a date.
      </p>
    </div>
  );
}
