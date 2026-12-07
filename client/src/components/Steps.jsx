import { MapPin, Timer, Handshake, Car } from 'lucide-react';

const steps = [
  { icon: MapPin, title: 'Set your trip', text: 'Enter pickup and destination, then choose an auto, mini cab, sedan or SUV. We show the distance and travel time.' },
  { icon: Timer, title: 'Drivers bid for 10 minutes', text: 'Nearby drivers send offers within a fair price range set by BidYatra. Offers appear on your screen as they arrive.' },
  { icon: Handshake, title: 'Pick any offer', text: 'Compare price, pickup time, rating and vehicle. You can choose any driver, not only the cheapest one.' },
  { icon: Car, title: 'Ride and pay', text: 'Share the start OTP with your driver, track the trip live, and pay by cash, UPI or online.' }
];

export default function Steps() {
  return (
    <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {steps.map(({ icon: Icon, title, text }, i) => (
        <li key={title} className="relative rounded-2xl bg-mist p-6">
          <span className="absolute right-5 top-4 text-3xl font-extrabold text-navy/10">{i + 1}</span>
          <Icon className="text-teal" size={28} />
          <h3 className="mt-4 text-lg font-bold">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink/75">{text}</p>
        </li>
      ))}
    </ol>
  );
}
