import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Policies',
  description: 'CHMR-FM governance documents and the volunteer handbook.',
};

const DOCS = [
  {
    title: 'Policies and Procedures',
    date: 'March 9, 2022',
    href: '/uploads/4/0/4/1/40417335/policies_and_procedures_mar_9_2022.pdf',
    note: 'The volunteer handbook — worth converting to a real web page (brief §7 phase 4) rather than staying a PDF.',
  },
  {
    title: 'New Volunteer Registration Form',
    href: '/uploads/4/0/4/1/40417335/volunteerregistrationform_1.pdf',
  },
];

/**
 * Brief §4/§7 phase 4: "governance documents and volunteer handbook,
 * existing PDFs converted." Converting the actual policy text needs a
 * lawyer/board review pass this rebuild doesn't have the source for, so this
 * links the real PDFs (carried over from capture/) rather than fabricating a
 * converted version.
 */
export default function PoliciesPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <h1 className="page-title">Policies</h1>
      <p className="lead mt-4">Governance documents and the volunteer handbook.</p>

      <ul className="mt-8 divide-y divide-line">
        {DOCS.map((doc) => (
          <li key={doc.href} className="py-4">
            <a href={doc.href} className="card-title text-ink hover:text-maroon">
              {doc.title} <span className="text-sm font-normal text-grey">(PDF)</span>
            </a>
            {doc.date && <p className="mt-0.5 text-sm text-grey">{doc.date}</p>}
            {doc.note && <p className="mt-1 text-sm text-grey">{doc.note}</p>}
          </li>
        ))}
      </ul>

      <p className="mt-8 text-sm text-grey">
        A complaints procedure and a formal accessibility statement don&apos;t exist yet — see{' '}
        <em>CHMR_content_workbook.xlsx</em>, tab 7. The{' '}
        <a href="/accessibility" className="text-maroon underline underline-offset-4">
          Accessibility
        </a>{' '}
        page on this site is a first draft toward that.
      </p>
    </div>
  );
}
