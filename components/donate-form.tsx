'use client';

import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const AMOUNTS = [10, 25, 50, 100];

export function DonateForm({
  donationLink,
  managerEmail,
}: {
  donationLink: string | null;
  managerEmail: string;
}) {
  const [amount, setAmount] = useState<number | null>(25);
  const [customAmount, setCustomAmount] = useState('');
  const [frequency, setFrequency] = useState<'one-time' | 'monthly'>('one-time');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const finalAmount = customAmount ? Number(customAmount) : amount;

  const mailtoHref = useMemo(() => {
    const subject = `Donation — $${finalAmount ?? '?'} ${frequency === 'monthly' ? 'monthly' : 'one-time'}`;
    const body = [
      `Amount: $${finalAmount ?? '(not specified)'}`,
      `Frequency: ${frequency === 'monthly' ? 'Monthly' : 'One-time'}`,
      name && `Name: ${name}`,
      email && `Email: ${email}`,
      '',
      "I'd like to make this donation — please let me know how to send it.",
    ]
      .filter(Boolean)
      .join('\n');
    return `mailto:${managerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [finalAmount, frequency, name, email, managerEmail]);

  if (donationLink) {
    return (
      <Button asChild size="lg" className="mt-8">
        <a href={donationLink}>Donate now</a>
      </Button>
    );
  }

  return (
    <form className="mt-8 flex flex-col gap-6">
      <div>
        <span className="mb-2 block text-sm font-bold">Amount</span>
        <div className="flex flex-wrap gap-2">
          {AMOUNTS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => {
                setAmount(a);
                setCustomAmount('');
              }}
              className={cn(
                'rounded-[3px] border px-4 py-2 text-[15px] font-bold',
                amount === a && !customAmount ? 'border-maroon bg-maroon text-white' : 'border-line hover:border-maroon/50'
              )}
            >
              ${a}
            </button>
          ))}
          <input
            type="number"
            min={1}
            placeholder="Other"
            value={customAmount}
            onChange={(e) => {
              setCustomAmount(e.target.value);
              setAmount(null);
            }}
            className="w-24 rounded-[3px] border border-line px-3 py-2 text-[15px] outline-none focus-visible:border-focus-ring"
          />
        </div>
      </div>

      <div>
        <span className="mb-2 block text-sm font-bold">Frequency</span>
        <div className="flex gap-2">
          {(['one-time', 'monthly'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFrequency(f)}
              className={cn(
                'rounded-[3px] border px-4 py-2 text-[15px] font-bold capitalize',
                frequency === f ? 'border-maroon bg-maroon text-white' : 'border-line hover:border-maroon/50'
              )}
            >
              {f === 'one-time' ? 'One-time' : 'Monthly'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="donor-name" className="mb-1.5 block text-sm font-bold">
            Name <span className="font-normal text-grey">(optional)</span>
          </label>
          <input
            id="donor-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-[3px] border border-line px-3 py-2.5 text-[15px] outline-none focus-visible:border-focus-ring"
          />
        </div>
        <div>
          <label htmlFor="donor-email" className="mb-1.5 block text-sm font-bold">
            Email <span className="font-normal text-grey">(optional)</span>
          </label>
          <input
            id="donor-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-[3px] border border-line px-3 py-2.5 text-[15px] outline-none focus-visible:border-focus-ring"
          />
        </div>
      </div>

      <Button asChild size="lg" className="self-start">
        <a href={mailtoHref}>Continue by email</a>
      </Button>

      <p className="caption">
        No payment processor is set up yet, so this opens an email to the station with your
        amount and frequency already filled in — they&apos;ll follow up on how to send it. See our{' '}
        <a href="/privacy" className="text-maroon underline underline-offset-4">
          privacy policy
        </a>
        .
      </p>
    </form>
  );
}
