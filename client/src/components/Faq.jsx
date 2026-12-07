import { ChevronDown } from 'lucide-react';

const faqs = [
  ['How long does bidding last?', 'Exactly 10 minutes. The server keeps the clock, so the timer stays correct even if you refresh or switch devices. You can accept an offer at any point before it ends.'],
  ['Do I have to take the lowest bid?', 'No. You can accept any offer. Price, pickup time, rating and vehicle are all shown so you can decide.'],
  ['What if no driver bids?', 'The request expires and you can create a new one straight away.'],
  ['How are fares kept fair?', 'Every vehicle type has a minimum and maximum fare based on distance, city and time of day. Drivers cannot bid outside that range.'],
  ['How does emergency booking work?', 'Emergency rides skip bidding. You see a fixed per-kilometre fare before you confirm, and the first suitable driver to accept gets the ride. It is a transport service and does not replace police or ambulance.'],
  ['How are drivers verified?', 'Drivers upload their licence, vehicle papers and ID. An admin reviews them, and only approved drivers can accept rides.'],
  ['Which payment methods work?', 'Cash, UPI and online payment through Razorpay. Online payments are confirmed only after the payment gateway verifies them.']
];

export default function Faq() {
  return (
    <div className="divide-y divide-navy/10 rounded-2xl border border-navy/10 bg-white">
      {faqs.map(([q, a]) => (
        <details key={q} className="group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-navy">
            {q}<ChevronDown size={18} className="shrink-0 transition group-open:rotate-180" />
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-ink/75">{a}</p>
        </details>
      ))}
    </div>
  );
}
