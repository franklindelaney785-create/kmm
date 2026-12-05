import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  Minus,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import { SECTION_BACKDROPS } from '../data/studioCatalog';
import {
  calculateBookingPrice,
  validateBookingInput,
  type BookingRecord,
  type SpaAddon,
  type SpaExperience,
  type SpaPackage,
} from '../lib/bookingEngine';

interface DateAvailability {
  date: string;
  openSlots: number;
  isBlocked: boolean;
}

interface TimeSlotAvailability {
  time: string;
  available: boolean;
}

interface BookingStudioProps {
  experiences: SpaExperience[];
  packages: SpaPackage[];
  addons: SpaAddon[];
  selectedExperienceId: string;
  selectedPackageId: string;
  paymentGateway: {
    stripeConfigured: boolean;
    mode: string;
  };
  onExperienceChange: (id: string) => void;
  onPackageChange: (id: string) => void;
}

const STEPS = [
  { id: 1, label: 'Experience' },
  { id: 2, label: 'Schedule' },
  { id: 3, label: 'Host Info' },
  { id: 4, label: 'Checkout' },
];

function formatDateLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function BookingStudio({
  experiences,
  packages,
  addons,
  selectedExperienceId,
  selectedPackageId,
  paymentGateway,
  onExperienceChange,
  onPackageChange,
}: BookingStudioProps) {
  const [step, setStep] = useState(1);
  const [guestCount, setGuestCount] = useState(6);
  const [addonIds, setAddonIds] = useState<string[]>(['guest-baskets']);
  const [paymentOption, setPaymentOption] = useState<'deposit' | 'full'>('deposit');

  const [dates, setDates] = useState<DateAvailability[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [timeSlots, setTimeSlots] = useState<TimeSlotAvailability[]>([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [loadingDates, setLoadingDates] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [occasion, setOccasion] = useState('Birthday Gathering');
  const [eventAddress, setEventAddress] = useState('');
  const [notes, setNotes] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  const activePackage = useMemo(
    () => packages.find((p) => p.id === selectedPackageId) || packages[0],
    [packages, selectedPackageId]
  );

  const activeExperience = useMemo(
    () => experiences.find((e) => e.id === selectedExperienceId) || experiences[0],
    [experiences, selectedExperienceId]
  );

  useEffect(() => {
    if (!activePackage) return;
    setGuestCount((prev) =>
      Math.max(activePackage.minGuests, Math.min(activePackage.maxGuests, prev))
    );
  }, [activePackage]);

  const fetchDates = useCallback(async () => {
    setLoadingDates(true);
    try {
      const resp = await fetch('/api/availability/dates');
      if (resp.ok) {
        const data = (await resp.json()) as { dates: DateAvailability[] };
        setDates(data.dates);
        const firstOpen = data.dates.find((d) => !d.isBlocked && d.openSlots > 0);
        if (firstOpen) {
          setSelectedDate((prev) => prev || firstOpen.date);
        }
      }
    } finally {
      setLoadingDates(false);
    }
  }, []);

  useEffect(() => {
    fetchDates();
  }, [fetchDates]);

  const fetchSlotsForDate = useCallback(async (date: string) => {
    if (!date) return;
    setLoadingSlots(true);
    try {
      const resp = await fetch(`/api/availability?date=${encodeURIComponent(date)}`);
      if (resp.ok) {
        const data = (await resp.json()) as { slots: TimeSlotAvailability[] };
        setTimeSlots(data.slots);
        const firstAvailable = data.slots.find((s) => s.available);
        setSelectedTime((prev) => {
          const stillAvailable = data.slots.some((s) => s.time === prev && s.available);
          return stillAvailable ? prev : firstAvailable?.time || '';
        });
      }
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    if (selectedDate) {
      fetchSlotsForDate(selectedDate);
    }
  }, [selectedDate, fetchSlotsForDate]);

  const selectedAddons = useMemo(
    () => addons.filter((a) => addonIds.includes(a.id)),
    [addons, addonIds]
  );

  const pricing = useMemo(() => {
    if (!activePackage) {
      return {
        baseAmount: 0,
        extraGuestsCount: 0,
        extraGuestAmount: 0,
        addonsAmount: 0,
        totalAmount: 0,
        depositAmount: 0,
        remainingBalance: 0,
        amountDueNow: 0,
      };
    }
    return calculateBookingPrice(activePackage, guestCount, selectedAddons, paymentOption);
  }, [activePackage, guestCount, selectedAddons, paymentOption]);

  const toggleAddon = (id: string) => {
    setAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleContinueFromDetails = () => {
    const check = validateBookingInput(
      {
        experienceId: activeExperience?.id || '',
        packageId: activePackage?.id || '',
        date: selectedDate,
        time: selectedTime,
        guestCount,
        addonIds,
        paymentOption,
        fullName,
        email,
        phone,
        eventAddress,
        occasion,
        notes,
      },
      activePackage
    );
    if (!check.valid) {
      setFieldErrors(check.errors);
      return;
    }
    setFieldErrors({});
    setStep(4);
  };

  const handleConfirmBooking = async () => {
    if (submitting || !activeExperience || !activePackage) return;
    setSubmitting(true);
    setSubmitError('');

    try {
      const resp = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          experienceId: activeExperience.id,
          packageId: activePackage.id,
          date: selectedDate,
          time: selectedTime,
          guestCount,
          addonIds,
          paymentOption,
          fullName,
          email,
          phone,
          eventAddress,
          occasion,
          notes,
        }),
      });

      const data = (await resp.json()) as {
        booking?: BookingRecord;
        checkoutUrl?: string | null;
        error?: string;
        errors?: Record<string, string>;
      };

      if (!resp.ok) {
        if (data.errors) setFieldErrors(data.errors);
        setSubmitError(data.error || 'Unable to complete reservation.');
        if (resp.status === 409) {
          await fetchSlotsForDate(selectedDate);
          await fetchDates();
          setStep(2);
        }
        return;
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      if (data.booking) {
        setConfirmedBooking(data.booking);
        await fetchSlotsForDate(selectedDate);
        await fetchDates();
      }
    } catch {
      setSubmitError('Network error while submitting your reservation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const darkInputClass =
    'w-full rounded-xl bg-[#0E0C0D] border border-white/[0.1] px-4 py-3.5 text-sm text-[#FAF7F3] placeholder:text-[#A59DA1]/45 focus:outline-none focus:border-[#D87898] transition-colors';

  return (
    <section
      id="booking"
      className="relative scroll-mt-24 bg-[#0E0C0D] text-[#FAF7F3] py-20 sm:py-28 overflow-hidden"
    >
      {/* Visible Rich Dark Editorial Photography Overlay */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src={SECTION_BACKDROPS.bookingOverlay}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-[0.22] saturate-[0.75] brightness-[0.82]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0E0C0D]/92 via-[#0E0C0D]/66 to-[#0E0C0D]/95"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 sm:px-10">
        <div className="max-w-xl mb-12 space-y-3">
          <h2 className="font-display text-4xl sm:text-5xl leading-[1.05] font-medium text-white">
            Reserve{' '}
            <span className="text-[#DFC7A7]">Online.</span>
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#C4BCBF]">
            Choose your ritual, open Bay Area time slot, and deposit preference for instant booking
            confirmation.
          </p>
        </div>

        {confirmedBooking ? (
          <div
            data-testid="booking-confirmation"
            className="rounded-3xl bg-[#181517]/95 backdrop-blur-xl shadow-[0_28px_70px_rgba(0,0,0,0.45)] p-8 sm:p-12 max-w-3xl mx-auto space-y-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#E57BA3]">
                  <CheckCircle2 className="w-4 h-4" />
                  Reservation Request Recorded
                </span>
                <h3 className="font-display text-3xl text-white">
                  Thank You, {confirmedBooking.fullName}
                </h3>
              </div>
              <div className="text-left sm:text-right">
                <span className="block text-xs text-[#A59DA1]">Reference</span>
                <span className="font-display text-2xl text-white tabular-nums">
                  {confirmedBooking.reference}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div>
                <span className="text-xs text-[#A59DA1]">Experience &amp; Tier</span>
                <p className="font-medium text-white mt-0.5">{confirmedBooking.experienceTitle}</p>
                <p className="text-[#A59DA1]">{confirmedBooking.packageName}</p>
              </div>
              <div>
                <span className="text-xs text-[#A59DA1]">Date &amp; Guests</span>
                <p className="font-medium text-white mt-0.5 tabular-nums">
                  {formatDateLabel(confirmedBooking.date)} at {confirmedBooking.time}
                </p>
                <p className="text-[#A59DA1] tabular-nums">{confirmedBooking.guestCount} Guests</p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-xs text-[#A59DA1]">Service Address</span>
                <p className="text-white mt-0.5">{confirmedBooking.eventAddress}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#110F10] p-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#A59DA1]">Estimated Total</span>
                <span className="font-medium text-white tabular-nums">
                  ${confirmedBooking.pricing.totalAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A59DA1]">
                  {confirmedBooking.paymentOption === 'full' ? 'Full Payment' : 'Deposit Due'}
                </span>
                <span className="font-semibold text-[#E57BA3] tabular-nums">
                  ${confirmedBooking.pricing.amountDueNow.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.04] p-4 flex items-start gap-3 text-xs leading-relaxed text-[#C6BEC2]">
              <Lock className="w-4 h-4 text-[#E57BA3] mt-0.5 shrink-0" />
              <p>
                <strong className="text-white">Gateway Status:</strong>{' '}
                {paymentGateway.stripeConfigured
                  ? 'Verified via live Stripe Checkout.'
                  : 'Slot held cleanly while Stripe merchant keys await owner activation. No card charge processed.'}
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setConfirmedBooking(null);
                  setStep(1);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#F7F3EE] text-[#110F10] px-7 py-3 text-sm font-semibold hover:bg-[#C84677] hover:text-white transition-colors"
              >
                <span>Book Another Gathering</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Dark Architectural Multi-Step Form */}
            <div className="lg:col-span-8 rounded-3xl bg-[#181517]/90 backdrop-blur-xl p-6 sm:p-10 shadow-[0_28px_70px_rgba(0,0,0,0.4)] space-y-8">
              <nav aria-label="Booking progress" className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pb-6 border-b border-white/[0.08]">
                {STEPS.map((s) => {
                  const isCurrent = step === s.id;
                  const isDone = step > s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        if (s.id < step) setStep(s.id);
                      }}
                      disabled={s.id > step}
                      className={`text-left px-4 py-3 rounded-2xl transition-all ${
                        isCurrent
                          ? 'bg-[#F7F3EE] text-[#110F10] shadow-md'
                          : isDone
                            ? 'bg-white/[0.08] text-white hover:bg-white/[0.12]'
                            : 'bg-white/[0.02] text-white/35 cursor-not-allowed'
                      }`}
                    >
                      <span
                        className={`block text-[11px] font-medium ${
                          isCurrent ? 'text-[#C84677]' : isDone ? 'text-[#E57BA3]' : 'text-white/30'
                        }`}
                      >
                        {isDone ? 'Completed' : isCurrent ? 'Active Step' : 'Upcoming'}
                      </span>
                      <span className="block text-sm font-semibold truncate">{s.label}</span>
                    </button>
                  );
                })}
              </nav>

              {step === 1 && activePackage && (
                <div className="space-y-7">
                  <div className="space-y-2">
                    <label
                      htmlFor="booking-experience-select"
                      className="flex items-center gap-2 text-xs font-medium text-[#C6BEC2]"
                    >
                      <Sparkles className="w-4 h-4 text-[#E57BA3]" />
                      <span>Preferred Experience</span>
                    </label>
                    <select
                      id="booking-experience-select"
                      value={activeExperience?.id || ''}
                      onChange={(e) => onExperienceChange(e.target.value)}
                      className={darkInputClass}
                    >
                      {experiences.map((exp) => (
                        <option key={exp.id} value={exp.id} className="bg-[#181517] text-[#F7F3EE]">
                          {exp.title} ({exp.durationLabel})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2.5">
                    <span className="block text-xs font-medium text-[#C6BEC2]">
                      Gathering Package
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {packages.map((pkg) => {
                        const selected = pkg.id === activePackage.id;
                        return (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => onPackageChange(pkg.id)}
                            className={`text-left rounded-2xl p-4 transition-all ${
                              selected
                                ? 'bg-[#F7F3EE] text-[#110F10] shadow-lg'
                                : 'bg-[#0D0B0C] text-white hover:bg-white/[0.05]'
                            }`}
                          >
                            <span className="block font-display text-xl font-medium">{pkg.name}</span>
                            <span
                              className={`mt-1 block text-xs tabular-nums ${
                                selected ? 'text-[#C84677] font-semibold' : 'text-[#A59DA1]'
                              }`}
                            >
                              ${pkg.basePrice} · {pkg.minGuests}–{pkg.maxGuests} guests
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0D0B0C] p-5">
                    <div className="flex items-center gap-4">
                      <Users className="w-7 h-7 text-[#D87898] shrink-0" strokeWidth={1.5} />
                      <div>
                        <span className="block text-sm font-semibold text-white">Guest Count</span>
                        <span className="text-xs text-[#A59DA1] tabular-nums">
                          {activePackage.minGuests}–{activePackage.maxGuests} guests (${activePackage.additionalGuestRate}/extra)
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setGuestCount((c) => Math.max(activePackage.minGuests, c - 1))
                        }
                        aria-label="Decrease guest count"
                        className="w-10 h-10 rounded-full bg-white/[0.07] text-white flex items-center justify-center hover:bg-white/[0.15] transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span data-testid="booking-guest-count" className="w-9 text-center font-display text-2xl text-white tabular-nums">
                        {guestCount}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setGuestCount((c) => Math.min(activePackage.maxGuests, c + 1))
                        }
                        aria-label="Increase guest count"
                        className="w-10 h-10 rounded-full bg-white/[0.07] text-white flex items-center justify-center hover:bg-white/[0.15] transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <span className="block text-xs font-medium text-[#C6BEC2]">
                      Optional Enhancements
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {addons.map((addon) => {
                        const checked = addonIds.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => toggleAddon(addon.id)}
                            className={`text-left rounded-2xl p-4 transition-all flex items-start gap-3.5 ${
                              checked
                                ? 'bg-[#A63A63]/22 text-white shadow-sm'
                                : 'bg-[#0E0C0D] text-[#FAF7F3]/85 hover:bg-white/[0.05]'
                            }`}
                          >
                            {checked ? (
                              <Check className="w-5 h-5 text-[#D87898] shrink-0 mt-0.5" strokeWidth={2} />
                            ) : (
                              <Plus className="w-5 h-5 text-[#A59DA1] shrink-0 mt-0.5" strokeWidth={1.6} />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-sm font-semibold text-white">{addon.name}</span>
                                <span className="text-xs font-medium text-[#D87898] tabular-nums shrink-0">
                                  +${addon.price}{addon.pricingType === 'per_guest' ? '/guest' : ' flat'}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[#A59DA1]">{addon.description}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="group inline-flex items-center gap-2 rounded-full bg-[#FAF7F3] text-[#0E0C0D] px-8 py-3.5 text-sm font-semibold hover:bg-[#A63A63] hover:text-white transition-colors"
                    >
                      <span>Continue to Date &amp; Time</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-7">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#C6BEC2]">
                      <Calendar className="w-4 h-4 text-[#E57BA3]" />
                      <span>Select Available Date</span>
                    </div>

                    {loadingDates ? (
                      <p className="text-sm text-[#A59DA1]">Loading dates...</p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {dates.slice(0, 12).map((d) => {
                          const unavailable = d.isBlocked || d.openSlots === 0;
                          const active = selectedDate === d.date;
                          return (
                            <button
                              key={d.date}
                              type="button"
                              disabled={unavailable}
                              onClick={() => setSelectedDate(d.date)}
                              className={`rounded-2xl p-3.5 text-left transition-all ${
                                unavailable
                                  ? 'bg-[#0D0B0C]/60 text-white/25 cursor-not-allowed'
                                  : active
                                    ? 'bg-[#F7F3EE] text-[#110F10] shadow-md'
                                    : 'bg-[#0D0B0C] text-white hover:bg-white/[0.06]'
                              }`}
                            >
                              <span className="block text-xs font-semibold">{formatDateLabel(d.date)}</span>
                              <span
                                className={`mt-1 block text-[11px] tabular-nums ${
                                  active ? 'text-[#C84677] font-medium' : 'text-[#A59DA1]'
                                }`}
                              >
                                {unavailable ? 'Unavailable' : `${d.openSlots} open slots`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#C6BEC2]">
                      <Clock className="w-4 h-4 text-[#E57BA3]" />
                      <span>Preferred Start Time ({formatDateLabel(selectedDate)})</span>
                    </div>

                    {loadingSlots ? (
                      <p className="text-sm text-[#A59DA1]">Checking time slots...</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {timeSlots.map((slot) => {
                          const active = selectedTime === slot.time;
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={!slot.available}
                              onClick={() => setSelectedTime(slot.time)}
                              className={`rounded-2xl px-4 py-3.5 text-left transition-all ${
                                !slot.available
                                  ? 'bg-[#0D0B0C]/60 text-white/25 cursor-not-allowed'
                                  : active
                                    ? 'bg-[#F7F3EE] text-[#110F10] shadow-md'
                                    : 'bg-[#0D0B0C] text-white hover:bg-white/[0.06]'
                              }`}
                            >
                              <span className="block text-sm font-semibold tabular-nums">{slot.time}</span>
                              <span
                                className={`block text-[11px] ${
                                  active ? 'text-[#C84677] font-medium' : 'text-[#A59DA1]'
                                }`}
                              >
                                {slot.available ? 'Available' : 'Already Reserved'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-6 py-3 text-sm font-medium text-white hover:bg-white/[0.15]"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      disabled={!selectedDate || !selectedTime}
                      onClick={() => setStep(3)}
                      className="group inline-flex items-center gap-2 rounded-full bg-[#F7F3EE] text-[#110F10] px-8 py-3.5 text-sm font-semibold hover:bg-[#C84677] hover:text-white disabled:opacity-45 transition-colors"
                    >
                      <span>Continue to Details</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="host-name" className="block text-xs font-medium text-[#C6BEC2] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        id="host-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className={darkInputClass}
                      />
                      {fieldErrors.fullName && (
                        <p className="mt-1 text-xs text-[#E57BA3]">{fieldErrors.fullName}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="host-email" className="block text-xs font-medium text-[#C6BEC2] mb-1.5">
                        Email *
                      </label>
                      <input
                        id="host-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={darkInputClass}
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-xs text-[#E57BA3]">{fieldErrors.email}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="host-phone" className="block text-xs font-medium text-[#C6BEC2] mb-1.5">
                        Phone *
                      </label>
                      <input
                        id="host-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(925) 555-0192"
                        className={darkInputClass}
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1 text-xs text-[#E57BA3]">{fieldErrors.phone}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="host-occasion" className="block text-xs font-medium text-[#C6BEC2] mb-1.5">
                        Occasion
                      </label>
                      <select
                        id="host-occasion"
                        value={occasion}
                        onChange={(e) => setOccasion(e.target.value)}
                        className={darkInputClass}
                      >
                        <option value="Birthday Gathering" className="bg-[#181517]">Birthday Gathering</option>
                        <option value="Bridal & Bachelorette" className="bg-[#181517]">Bridal &amp; Bachelorette</option>
                        <option value="Girls Night In" className="bg-[#181517]">Girls Night In</option>
                        <option value="Baby Shower" className="bg-[#181517]">Baby Shower</option>
                        <option value="Corporate Wellness" className="bg-[#181517]">Corporate Wellness</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="host-address" className="block text-xs font-medium text-[#C6BEC2] mb-1.5">
                      Bay Area Event Address *
                    </label>
                    <input
                      id="host-address"
                      type="text"
                      value={eventAddress}
                      onChange={(e) => setEventAddress(e.target.value)}
                      placeholder="Street address & Bay Area city"
                      className={darkInputClass}
                    />
                    {fieldErrors.eventAddress && (
                      <p className="mt-1 text-xs text-[#E57BA3]">{fieldErrors.eventAddress}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="host-notes" className="block text-xs font-medium text-[#C6BEC2] mb-1.5">
                      Sensitivities or Event Notes
                    </label>
                    <textarea
                      id="host-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Allergies, parking details, or music preferences."
                      className={darkInputClass}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-6 py-3 text-sm font-medium text-white hover:bg-white/[0.15]"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleContinueFromDetails}
                      className="group inline-flex items-center gap-2 rounded-full bg-[#F7F3EE] text-[#110F10] px-8 py-3.5 text-sm font-semibold hover:bg-[#C84677] hover:text-white transition-colors"
                    >
                      <span>Review Your Booking</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              )}

              {step === 4 && activePackage && activeExperience && (
                <div className="space-y-6">
                  <div className="rounded-2xl bg-[#0D0B0C] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-xs text-[#A59DA1]">Experience</span>
                      <p className="font-semibold text-white mt-0.5">{activeExperience.title}</p>
                      <p className="text-xs text-[#A59DA1]">{activePackage.name}</p>
                    </div>
                    <div>
                      <span className="text-xs text-[#A59DA1]">Schedule</span>
                      <p className="font-semibold text-white mt-0.5 tabular-nums">
                        {formatDateLabel(selectedDate)} · {selectedTime}
                      </p>
                      <p className="text-xs text-[#A59DA1] tabular-nums">{guestCount} Guests</p>
                    </div>
                    <div>
                      <span className="text-xs text-[#A59DA1]">Host</span>
                      <p className="font-semibold text-white mt-0.5">{fullName}</p>
                      <p className="text-xs text-[#A59DA1]">{email} · {phone}</p>
                    </div>
                    <div>
                      <span className="text-xs text-[#A59DA1]">Location</span>
                      <p className="text-white mt-0.5">{eventAddress}</p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#C6BEC2]">
                      <CreditCard className="w-4 h-4 text-[#E57BA3]" />
                      <span>Payment Option</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentOption('deposit')}
                        className={`rounded-2xl p-4 text-left transition-all ${
                          paymentOption === 'deposit'
                            ? 'bg-[#F7F3EE] text-[#110F10] shadow-md'
                            : 'bg-[#0D0B0C] text-white hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="block text-sm font-semibold">
                          {Math.round(activePackage.depositRate * 100)}% Deposit
                        </span>
                        <span
                          className={`mt-1 block text-xs tabular-nums ${
                            paymentOption === 'deposit' ? 'text-[#C84677] font-medium' : 'text-[#A59DA1]'
                          }`}
                        >
                          ${pricing.depositAmount.toFixed(2)} now · ${pricing.remainingBalance.toFixed(2)} later
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentOption('full')}
                        className={`rounded-2xl p-4 text-left transition-all ${
                          paymentOption === 'full'
                            ? 'bg-[#F7F3EE] text-[#110F10] shadow-md'
                            : 'bg-[#0D0B0C] text-white hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="block text-sm font-semibold">Pay in Full</span>
                        <span
                          className={`mt-1 block text-xs tabular-nums ${
                            paymentOption === 'full' ? 'text-[#C84677] font-medium' : 'text-[#A59DA1]'
                          }`}
                        >
                          ${pricing.totalAmount.toFixed(2)} total · $0.00 balance
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#0D0B0C] p-4 flex items-start gap-3 text-xs leading-relaxed text-[#C6BEC2]">
                    <Lock className="w-4 h-4 text-[#E57BA3] mt-0.5 shrink-0" />
                    <p>
                      {paymentGateway.stripeConfigured
                        ? `Redirects to encrypted Stripe Checkout for $${pricing.amountDueNow.toFixed(2)}.`
                        : 'Stripe/Square live merchant keys await owner setup. Submitting now holds your date cleanly with a reference and zero card charge.'}
                    </p>
                  </div>

                  {submitError && (
                    <div role="alert" className="rounded-2xl bg-[#C84677]/15 px-4 py-3 text-xs text-[#E57BA3]">
                      {submitError}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-6 py-3 text-sm font-medium text-white hover:bg-white/[0.15]"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleConfirmBooking}
                      className="inline-flex items-center gap-2 rounded-full bg-[#A63A63] text-white px-8 py-3.5 text-sm font-semibold hover:bg-[#8E2F54] disabled:opacity-50 transition-colors"
                    >
                      <span>{submitting ? 'Reserving...' : 'Secure Your Reservation'}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Dark Matte Sticky Live Estimate Panel */}
            <aside className="lg:col-span-4 rounded-3xl mm-glass-obsidian p-7 sm:p-8 space-y-6 lg:sticky lg:top-28">
              <div className="space-y-1 border-b border-white/[0.08] pb-5">
                <span className="text-xs font-medium text-[#D87898]">Live Estimate</span>
                <h3 className="font-display text-2xl sm:text-3xl text-white">
                  {activePackage?.name || 'Custom Tier'}
                </h3>
                <p className="text-xs text-[#A59DA1]">{activeExperience?.title}</p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#A59DA1]">
                    Base ({activePackage?.includedGuests} guests)
                  </span>
                  <span className="text-white tabular-nums">${pricing.baseAmount.toFixed(2)}</span>
                </div>
                {pricing.extraGuestsCount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#A59DA1] tabular-nums">
                      +{pricing.extraGuestsCount} Guest{pricing.extraGuestsCount > 1 ? 's' : ''}
                    </span>
                    <span className="text-white tabular-nums">${pricing.extraGuestAmount.toFixed(2)}</span>
                  </div>
                )}
                {selectedAddons.map((addon) => (
                  <div key={addon.id} className="flex justify-between text-xs text-[#C6BEC2]">
                    <span>{addon.name}</span>
                    <span className="tabular-nums">
                      +$
                      {(addon.pricingType === 'per_guest'
                        ? addon.price * guestCount
                        : addon.price
                      ).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/[0.08] pt-5 space-y-2.5 text-sm">
                <div className="flex justify-between items-baseline font-medium">
                  <span className="text-[#C6BEC2]">Estimated Total</span>
                  <span className="font-display text-3xl text-white tabular-nums">
                    ${pricing.totalAmount.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#E57BA3]">
                  <span>{paymentOption === 'full' ? 'Due Now' : 'Deposit (35%)'}</span>
                  <span className="font-semibold tabular-nums">${pricing.amountDueNow.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#A59DA1]">
                  <span>Remaining Balance</span>
                  <span className="tabular-nums">${pricing.remainingBalance.toFixed(2)}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
