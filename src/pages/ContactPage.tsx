import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import type { CustomerProfile, NotificationLog } from '../types';

interface ContactPageProps {
  customer: CustomerProfile | null;
  onSubmitContact: (payload: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }) => Promise<{ notification: NotificationLog }>;
}

export function ContactPage({ customer, onSubmitContact }: ContactPageProps) {
  const [name, setName] = useState(customer?.name ?? '');
  const [email, setEmail] = useState(customer?.email ?? '');
  const [phone, setPhone] = useState(customer?.phone ?? '');
  const [subject, setSubject] = useState('Bridal Trousseau Consultation');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sentNote, setSentNote] = useState<NotificationLog | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await onSubmitContact({ name, email, phone, subject, message });
      setSentNote(res.notification);
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12">
      <div className="pb-6 border-b border-[#E4D9C8]">
        <p className="text-xs tracking-[0.12em] uppercase text-[#5C4F4C] mb-1.5">
          Showroom & Inquiries
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F1918]">
          Contact OrnaTech
        </h1>
        <p className="mt-2 text-sm text-[#5C4F4C] max-w-2xl">
          Reach our bridal stylists regarding temple jewellery sets, custom oddiyanam sizing, or
          family trousseau appointments.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-[#3D0B12] text-[#EFE4C8] p-7 sm:p-9 space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
            Heritage Showroom
          </h2>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-[#C9A227] shrink-0 mt-1" />
              <p className="leading-relaxed">
                42 North Mada Street, Mylapore Heritage Quarter, Chennai, Tamil Nadu 600004
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-[#C9A227] shrink-0" />
              <span className="tabular-nums">+91 44 2498 0108 (Demo)</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-[#C9A227] shrink-0" />
              <span>concierge@ornatech-bridal.demo</span>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-4 w-4 text-[#C9A227] shrink-0 mt-1" />
              <p>Monday – Sunday · 10:30 AM to 8:00 PM IST</p>
            </div>
          </div>

          <p className="pt-5 border-t border-[#58111A] text-xs text-[#EFE4C8]/75 leading-relaxed">
            Every submitted message is recorded persistently and dispatches a local simulated SNS
            notification event in demo mode.
          </p>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E4D9C8] p-7 sm:p-9">
          <h2 className="font-display text-2xl font-semibold text-[#1F1918] mb-5">
            Send an inquiry
          </h2>

          {sentNote && (
            <div className="mb-6 bg-[#FAF7F2] border border-[#B8860B] p-4 flex items-start gap-3 text-sm">
              <CheckCircle2 className="h-5 w-5 text-[#B8860B] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1F1918]">Message received</p>
                <p className="text-xs text-[#5C4F4C] mt-0.5">
                  Logged under notification reference {sentNote.notification_id}. Our team will
                  respond shortly.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="mb-5 p-3 text-xs bg-[#58111A]/8 border border-[#58111A]/30 text-[#58111A]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cnt-name" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                  Your name
                </label>
                <input
                  id="cnt-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
                />
              </div>
              <div>
                <label htmlFor="cnt-email" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                  Email address
                </label>
                <input
                  id="cnt-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cnt-phone" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                  Phone number (optional)
                </label>
                <input
                  id="cnt-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
                />
              </div>
              <div>
                <label htmlFor="cnt-subject" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                  Inquiry topic
                </label>
                <select
                  id="cnt-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
                >
                  <option>Bridal Trousseau Consultation</option>
                  <option>Custom Oddiyanam Sizing</option>
                  <option>Temple Jewellery Details</option>
                  <option>Order or Coupon Support</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="cnt-message" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                Message
              </label>
              <textarea
                id="cnt-message"
                rows={4}
                required
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your wedding date, saree colours, or favourite jewellery styles..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="px-6 py-3 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {busy ? 'Sending message...' : 'Send message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
