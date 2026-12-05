import { useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, Instagram, Mail, MapPin, Minus, Phone, Plus } from 'lucide-react';
import { BUSINESS_INFO, SECTION_BACKDROPS } from '../data/studioCatalog';
import { validateInquiryInput, type FaqItem } from '../lib/bookingEngine';

interface FaqAndContactProps {
  faqs: FaqItem[];
}

export function FaqAndContact({ faqs }: FaqAndContactProps) {
  const [openFaqId, setOpenFaqId] = useState<string>(faqs[0]?.id || '');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [occasion, setOccasion] = useState('Birthday Gathering');
  const [guestCount, setGuestCount] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const validation = validateInquiryInput({
      name,
      email,
      phone,
      occasion,
      guestCount,
      preferredDate,
      message,
      website,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setSubmitError('');

    try {
      const resp = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          occasion,
          guestCount,
          preferredDate,
          message,
          website,
        }),
      });
      const data = (await resp.json()) as {
        inquiry?: { reference: string };
        error?: string;
      };
      if (!resp.ok || !data.inquiry) {
        setSubmitError(data.error || 'Could not send your inquiry.');
        return;
      }
      setSubmittedRef(data.inquiry.reference);
      setName('');
      setEmail('');
      setPhone('');
      setGuestCount('');
      setPreferredDate('');
      setMessage('');
    } catch {
      setSubmitError('Network error sending inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const darkInquiryInput =
    'w-full rounded-xl bg-[#0E0C0D] border border-white/[0.1] px-4 py-3.5 text-sm text-[#FAF7F3] placeholder:text-[#A59DA1]/45 focus:outline-none focus:border-[#D87898] transition-colors';

  return (
    <section
      id="contact"
      className="relative scroll-mt-24 bg-[#F5F1EC] text-[#151214] py-20 sm:py-28 overflow-hidden"
    >
      {/* Visible Warm Editorial Photography Overlay */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src={SECTION_BACKDROPS.contactOverlay}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-[0.16] saturate-[0.75]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#F5F1EC]/92 via-[#F5F1EC]/68 to-[#F5F1EC]/92"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 sm:px-10 space-y-24">
        {/* Compact Split FAQ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-4">
            <h2 className="font-display text-4xl sm:text-5xl leading-[1.05] font-medium text-[#151214]">
              Questions,{' '}
              <span className="text-[#A63A63]">Answered.</span>
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#645D61]">
              Setup essentials, Bay Area travel coverage, and scheduling policy details.
            </p>
            <p className="text-xs leading-relaxed text-[#645D61]/85 pt-4 border-t border-[#141113]/[0.08]">
              MASK &amp; MINGLE LLC is launching our inaugural Bay Area parties—verified host reviews
              will publish here as founding gatherings conclude.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-3">
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`rounded-2xl transition-all ${
                    isOpen ? 'bg-white shadow-[0_14px_34px_rgba(20,17,19,0.06)]' : 'bg-white/65 hover:bg-white'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="w-full flex items-center justify-between gap-6 text-left px-6 py-5"
                  >
                    <span className="font-display text-lg sm:text-xl text-[#151214]">
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <Minus className="w-5 h-5 text-[#A63A63] shrink-0" strokeWidth={1.75} />
                    ) : (
                      <Plus className="w-5 h-5 text-[#151214]/65 shrink-0" strokeWidth={1.75} />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 text-sm leading-relaxed text-[#645D61]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Concierge Inquiry Split — Sleek Dark Theme Inquiry Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pt-12 border-t border-[#141113]/[0.08]">
          <div className="lg:col-span-5 space-y-7">
            <div className="space-y-3">
              <h2 className="font-display text-4xl sm:text-5xl leading-[1.05] font-medium text-[#151214]">
                Plan Your{' '}
                <span className="text-[#A63A63]">Gathering.</span>
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#645D61]">
                Custom guest counts, bridal weekends, or neighborhood questions—reach our studio
                directly.
              </p>
            </div>

            <div className="space-y-4 text-sm text-[#151214]">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="flex items-center gap-4 hover:text-[#A63A63] transition-colors"
              >
                <Phone className="w-6 h-6 text-[#A63A63] shrink-0" strokeWidth={1.6} />
                <span className="font-medium tabular-nums">{BUSINESS_INFO.phone}</span>
              </a>
              <div className="flex items-center gap-4">
                <Mail className="w-6 h-6 text-[#A63A63] shrink-0" strokeWidth={1.6} />
                <span className="font-medium">{BUSINESS_INFO.emailDisplay}</span>
              </div>
              <div className="flex items-center gap-4">
                <Instagram className="w-6 h-6 text-[#A63A63] shrink-0" strokeWidth={1.6} />
                <span className="font-medium">{BUSINESS_INFO.instagramHandle}</span>
              </div>
              <div className="flex items-center gap-4">
                <MapPin className="w-6 h-6 text-[#A63A63] shrink-0" strokeWidth={1.6} />
                <span className="font-medium">{BUSINESS_INFO.serviceArea}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-[#161315] text-[#FAF7F3] p-7 sm:p-10 shadow-[0_28px_70px_rgba(14,12,13,0.24)]">
            {submittedRef ? (
              <div data-testid="inquiry-confirmation" className="py-6 space-y-4">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#D87898]">
                  <CheckCircle2 className="w-5 h-5" strokeWidth={1.75} />
                  Confirmed
                </span>
                <h3 className="font-display text-3xl text-white">Inquiry Received</h3>
                <p className="text-sm sm:text-base text-[#A59DA1]">
                  Reference <strong className="text-white tabular-nums">{submittedRef}</strong>{' '}
                  has been recorded. We reply personally within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FAF7F3] text-[#0E0C0D] px-6 py-2.5 text-sm font-semibold hover:bg-[#A63A63] hover:text-white transition-colors"
                >
                  <span>Send Another Note</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="inq-name" className="block text-xs font-medium text-[#C6BEC2] mb-1.5">
                      Name *
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className={darkInquiryInput}
                    />
                    {errors.name && <p className="mt-1 text-xs text-[#E57BA3]">{errors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="inq-email" className="block text-xs font-medium text-[#C6BEC2] mb-1.5">
                      Email *
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={darkInquiryInput}
                    />
                    {errors.email && <p className="mt-1 text-xs text-[#E57BA3]">{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="inq-phone" className="block text-xs font-medium text-[#C6BEC2] mb-1.5">
                      Phone
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(925) 555-0192"
                      className={darkInquiryInput}
                    />
                    {errors.phone && <p className="mt-1 text-xs text-[#E57BA3]">{errors.phone}</p>}
                  </div>

                  <div>
                    <label htmlFor="inq-occasion" className="block text-xs font-medium text-[#C6BEC2] mb-1.5">
                      Occasion
                    </label>
                    <input
                      id="inq-occasion"
                      type="text"
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className={darkInquiryInput}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="inq-message" className="block text-xs font-medium text-[#C6BEC2] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="inq-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="City, guest count, and preferred dates."
                    className={darkInquiryInput}
                  />
                  {errors.message && <p className="mt-1 text-xs text-[#E57BA3]">{errors.message}</p>}
                </div>

                {submitError && (
                  <p role="alert" className="text-xs text-[#E57BA3]">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="group inline-flex items-center gap-2 rounded-full bg-[#FAF7F3] text-[#0E0C0D] px-8 py-3.5 text-sm font-semibold hover:bg-[#A63A63] hover:text-white disabled:opacity-50 transition-colors"
                >
                  <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
