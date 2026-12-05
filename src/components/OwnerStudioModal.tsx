import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { BookingRecord, SpaPackage } from '../lib/bookingEngine';

interface OwnerStudioModalProps {
  open: boolean;
  onClose: () => void;
  onCatalogUpdated: () => void;
}

interface InquiryRecord {
  reference: string;
  name: string;
  email: string;
  phone: string;
  occasion: string;
  message: string;
  createdAt: string;
}

export function OwnerStudioModal({
  open,
  onClose,
  onCatalogUpdated,
}: OwnerStudioModalProps) {
  const [token, setToken] = useState<string | null>(null);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [packages, setPackages] = useState<SpaPackage[]>([]);
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [blockDateInput, setBlockDateInput] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    fetch('/api/studio/auth-status')
      .then((r) => r.json())
      .then((d: { configured: boolean }) => setConfigured(d.configured))
      .catch(() => setConfigured(false));
  }, [open]);

  const loadDashboard = async (authToken: string) => {
    const resp = await fetch('/api/studio/dashboard', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (resp.ok) {
      const data = (await resp.json()) as {
        bookings: BookingRecord[];
        inquiries: InquiryRecord[];
        packages: SpaPackage[];
        blockedDates: string[];
      };
      setBookings(data.bookings);
      setInquiries(data.inquiries);
      setPackages(data.packages);
      setBlockedDates(data.blockedDates);
    }
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = configured ? '/api/studio/login' : '/api/studio/claim-passcode';
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = (await resp.json()) as { token?: string; error?: string };
    if (!resp.ok || !data.token) {
      setAuthError(data.error || 'Authentication failed.');
      return;
    }
    setToken(data.token);
    setPasscode('');
    await loadDashboard(data.token);
  };

  const handleSavePackage = async (pkg: SpaPackage) => {
    if (!token) return;
    setSavingId(pkg.id);
    try {
      const resp = await fetch(`/api/studio/packages/${encodeURIComponent(pkg.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          basePrice: Number(pkg.basePrice),
          additionalGuestRate: Number(pkg.additionalGuestRate),
          durationLabel: pkg.durationLabel,
        }),
      });
      if (resp.ok) {
        await loadDashboard(token);
        onCatalogUpdated();
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleBlockDate = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !blockDateInput) return;
    const resp = await fetch('/api/studio/blocked-dates', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ date: blockDateInput }),
    });
    if (resp.ok) {
      setBlockDateInput('');
      await loadDashboard(token);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Owner Studio Manager"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-3xl bg-[#181517] text-[#F7F3EE] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between px-7 py-5 bg-[#181517]/95 backdrop-blur border-b border-white/[0.08]">
          <div>
            <h3 className="font-display text-2xl sm:text-3xl text-white">
              Owner Studio Manager
            </h3>
            <p className="text-xs text-[#A59DA1]">
              Manage packages, date availability, reservations, and inquiries.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Owner Studio Manager"
            className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center hover:bg-white/[0.16]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-7 sm:p-8 space-y-8">
          {!token ? (
            <form onSubmit={handleAuthSubmit} className="max-w-md space-y-4">
              <p className="text-sm text-[#A59DA1]">
                {configured
                  ? 'Enter your studio passcode to review bookings and update pricing.'
                  : 'Create an owner passcode (min. 6 characters) to claim your studio management console.'}
              </p>
              <div>
                <label htmlFor="owner-passcode" className="block text-xs font-medium mb-1.5 text-[#C6BEC2]">
                  Studio Passcode
                </label>
                <input
                  id="owner-passcode"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode"
                  className="w-full rounded-xl bg-[#0D0B0C] border border-white/[0.1] px-4 py-3 text-sm text-[#F7F3EE] focus:outline-none focus:border-[#E57BA3]"
                />
              </div>
              {authError && <p className="text-xs text-[#E57BA3]">{authError}</p>}
              <button
                type="submit"
                className="rounded-full bg-[#F7F3EE] text-[#110F10] px-6 py-3 text-sm font-semibold hover:bg-[#C84677] hover:text-white transition-colors"
              >
                {configured ? 'Unlock Studio' : 'Claim & Open Studio'}
              </button>
            </form>
          ) : (
            <div className="space-y-10">
              {/* Package Pricing Editor */}
              <div className="space-y-4">
                <h4 className="font-display text-2xl text-white">Package Rates</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="rounded-2xl bg-[#0D0B0C] p-5 space-y-3 text-sm"
                    >
                      <p className="font-semibold text-[#E57BA3]">{pkg.name}</p>
                      <div>
                        <label className="block text-xs text-[#A59DA1] mb-1">Base Price ($)</label>
                        <input
                          type="number"
                          value={pkg.basePrice}
                          onChange={(e) =>
                            setPackages((prev) =>
                              prev.map((p) =>
                                p.id === pkg.id ? { ...p, basePrice: Number(e.target.value) } : p
                              )
                            )
                          }
                          className="w-full rounded-lg bg-[#181517] border border-white/[0.1] px-3 py-1.5 tabular-nums text-[#F7F3EE]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#A59DA1] mb-1">Duration Label</label>
                        <input
                          type="text"
                          value={pkg.durationLabel}
                          onChange={(e) =>
                            setPackages((prev) =>
                              prev.map((p) =>
                                p.id === pkg.id ? { ...p, durationLabel: e.target.value } : p
                              )
                            )
                          }
                          className="w-full rounded-lg bg-[#181517] border border-white/[0.1] px-3 py-1.5 text-[#F7F3EE]"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={savingId === pkg.id}
                        onClick={() => handleSavePackage(pkg)}
                        className="w-full rounded-full bg-[#F7F3EE] text-[#110F10] py-2 text-xs font-semibold hover:bg-[#C84677] hover:text-white transition-colors"
                      >
                        {savingId === pkg.id ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Date Availability Controls */}
              <div className="space-y-3">
                <h4 className="font-display text-2xl text-white">Block or Unblock Dates</h4>
                <form onSubmit={handleToggleBlockDate} className="flex flex-wrap gap-3">
                  <input
                    type="date"
                    value={blockDateInput}
                    onChange={(e) => setBlockDateInput(e.target.value)}
                    className="rounded-xl bg-[#0D0B0C] border border-white/[0.1] px-4 py-2 text-sm text-[#F7F3EE]"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-white/[0.1] px-5 py-2 text-xs font-medium text-white hover:bg-white/[0.18]"
                  >
                    Toggle Blocked Date
                  </button>
                </form>
                {blockedDates.length > 0 && (
                  <p className="text-xs text-[#A59DA1]">
                    Blocked dates: {blockedDates.join(', ')}
                  </p>
                )}
              </div>

              {/* Bookings List */}
              <div className="space-y-3">
                <h4 className="font-display text-2xl text-white">
                  Reservations ({bookings.length})
                </h4>
                {bookings.length === 0 ? (
                  <p className="text-sm text-[#A59DA1]">No bookings submitted yet.</p>
                ) : (
                  <div className="space-y-3">
                    {bookings.map((b) => (
                      <div
                        key={b.reference}
                        className="rounded-2xl bg-[#0D0B0C] p-4 flex flex-wrap justify-between gap-4 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#E57BA3]">
                            {b.reference} · {b.fullName}
                          </p>
                          <p className="text-xs text-[#A59DA1]">
                            {b.experienceTitle} ({b.packageName}) · {b.date} at {b.time} ·{' '}
                            {b.guestCount} guests
                          </p>
                        </div>
                        <div className="text-right tabular-nums">
                          <p className="font-semibold text-white">${b.pricing.totalAmount.toFixed(2)}</p>
                          <p className="text-xs text-[#A59DA1]">{b.paymentStatus}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Inquiries List */}
              <div className="space-y-3">
                <h4 className="font-display text-2xl text-white">Inquiries ({inquiries.length})</h4>
                {inquiries.length === 0 ? (
                  <p className="text-sm text-[#A59DA1]">No custom inquiries yet.</p>
                ) : (
                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.reference}
                        className="rounded-2xl bg-[#0D0B0C] p-4 text-sm space-y-1"
                      >
                        <p className="font-semibold text-[#E57BA3]">
                          {inq.reference} · {inq.name} ({inq.email})
                        </p>
                        <p className="text-xs text-[#A59DA1]">{inq.occasion}</p>
                        <p className="text-sm text-[#F7F3EE]/85">{inq.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
