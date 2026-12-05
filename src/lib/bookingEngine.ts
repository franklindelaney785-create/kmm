export interface SpaExperience {
  id: string;
  title: string;
  category: 'Private Spa Parties' | 'Group Skincare' | 'Signature Facials' | 'Skincare Education' | 'Special Occasions';
  occasions: string[];
  description: string;
  highlights: string[];
  durationLabel: string;
  startingEstimate: number;
  minGuests: number;
  maxGuests: number;
  imageUrl: string;
  videoUrl?: string;
  posterUrl?: string;
}

export interface SpaPackage {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  basePrice: number;
  includedGuests: number;
  minGuests: number;
  maxGuests: number;
  additionalGuestRate: number;
  durationLabel: string;
  depositRate: number; // e.g. 0.35 for 35%
  inclusions: string[];
  featured?: boolean;
  pricingNote: string;
}

export interface SpaAddon {
  id: string;
  name: string;
  description: string;
  price: number;
  pricingType: 'per_guest' | 'flat';
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Spa Experiences' | 'Skincare Moments' | 'Group Gatherings' | 'Products & Details' | 'Behind the Scenes';
  mediaType: 'image' | 'video';
  src: string;
  posterUrl?: string;
  aspect: 'portrait' | 'landscape' | 'tall';
  caption: string;
}

export interface EducationArticle {
  id: string;
  category: 'Skincare Basics' | 'Self-Care Rituals' | 'Healthy Skin Habits' | 'Product Knowledge';
  title: string;
  excerpt: string;
  readTime: string;
  imageUrl: string;
  paragraphs: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface BookingInput {
  experienceId: string;
  packageId: string;
  date: string; // YYYY-MM-DD
  time: string;
  guestCount: number;
  addonIds: string[];
  paymentOption: 'deposit' | 'full';
  fullName: string;
  email: string;
  phone: string;
  eventAddress: string;
  occasion: string;
  notes?: string;
}

export interface PriceBreakdown {
  baseAmount: number;
  extraGuestsCount: number;
  extraGuestAmount: number;
  addonsAmount: number;
  totalAmount: number;
  depositAmount: number;
  remainingBalance: number;
  amountDueNow: number;
}

export interface BookingRecord {
  reference: string;
  experienceId: string;
  experienceTitle: string;
  packageId: string;
  packageName: string;
  date: string;
  time: string;
  guestCount: number;
  addonIds: string[];
  addonNames: string[];
  paymentOption: 'deposit' | 'full';
  paymentStatus: 'awaiting_gateway_configuration' | 'deposit_paid' | 'paid_in_full';
  pricing: PriceBreakdown;
  fullName: string;
  email: string;
  phone: string;
  eventAddress: string;
  occasion: string;
  notes: string;
  status: 'confirmed_pending_payment_setup' | 'confirmed' | 'cancelled';
  createdAt: string;
}

export interface InquiryInput {
  name: string;
  email: string;
  phone: string;
  occasion: string;
  guestCount: string;
  preferredDate: string;
  message: string;
  website?: string; // honeypot
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function calculateBookingPrice(
  pkg: SpaPackage,
  guestCount: number,
  selectedAddons: SpaAddon[],
  paymentOption: 'deposit' | 'full'
): PriceBreakdown {
  const safeGuests = Math.max(pkg.minGuests, Math.min(pkg.maxGuests, Math.floor(guestCount)));
  const baseAmount = roundCurrency(pkg.basePrice);
  const extraGuestsCount = Math.max(0, safeGuests - pkg.includedGuests);
  const extraGuestAmount = roundCurrency(extraGuestsCount * pkg.additionalGuestRate);

  const addonsAmount = roundCurrency(
    selectedAddons.reduce((sum, addon) => {
      return sum + (addon.pricingType === 'per_guest' ? addon.price * safeGuests : addon.price);
    }, 0)
  );

  const totalAmount = roundCurrency(baseAmount + extraGuestAmount + addonsAmount);
  const depositAmount = roundCurrency(totalAmount * pkg.depositRate);
  const remainingBalance =
    paymentOption === 'full' ? 0 : roundCurrency(totalAmount - depositAmount);
  const amountDueNow = paymentOption === 'full' ? totalAmount : depositAmount;

  return {
    baseAmount,
    extraGuestsCount,
    extraGuestAmount,
    addonsAmount,
    totalAmount,
    depositAmount,
    remainingBalance,
    amountDueNow,
  };
}

export function validateBookingInput(
  input: BookingInput,
  pkg: SpaPackage | undefined
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!input.experienceId?.trim()) {
    errors.experienceId = 'Please choose an experience.';
  }
  if (!pkg) {
    errors.packageId = 'Please select a valid gathering package.';
  } else {
    if (!Number.isFinite(input.guestCount) || input.guestCount < pkg.minGuests || input.guestCount > pkg.maxGuests) {
      errors.guestCount = `Guest count for ${pkg.name} must be between ${pkg.minGuests} and ${pkg.maxGuests}.`;
    }
  }
  if (!input.date || !DATE_PATTERN.test(input.date)) {
    errors.date = 'Please select an available event date.';
  }
  if (!input.time?.trim()) {
    errors.time = 'Please choose a preferred start time.';
  }
  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!input.email || !EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  const digits = (input.phone || '').replace(/\D/g, '');
  if (digits.length < 10) {
    errors.phone = 'Please enter a valid 10-digit phone number.';
  }
  if (!input.eventAddress || input.eventAddress.trim().length < 6) {
    errors.eventAddress = 'Please enter the Bay Area event address or neighborhood.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateInquiryInput(
  input: InquiryInput
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (input.website && input.website.trim().length > 0) {
    errors.form = 'Submission rejected.';
  }
  if (!input.name || input.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }
  if (!input.email || !EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (input.phone && input.phone.replace(/\D/g, '').length > 0 && input.phone.replace(/\D/g, '').length < 10) {
    errors.phone = 'Please enter a complete 10-digit phone number.';
  }
  if (!input.message || input.message.trim().length < 10) {
    errors.message = 'Please share a few details about your gathering.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function hasSlotConflict(
  existingBookings: Pick<BookingRecord, 'date' | 'time' | 'status'>[],
  date: string,
  time: string
): boolean {
  return existingBookings.some(
    (b) => b.status !== 'cancelled' && b.date === date && b.time === time
  );
}

export function generateBookingReference(dateStr: string, sequence: number): string {
  const compactDate = dateStr.replace(/-/g, '').slice(0, 8) || '20261201';
  const paddedSeq = String(sequence).padStart(4, '0');
  return `MM-${compactDate}-${paddedSeq}`;
}

export function filterExperiences(
  experiences: SpaExperience[],
  filters: {
    occasion: string;
    experienceType: string;
    guestCount: string;
  }
): SpaExperience[] {
  return experiences.filter((item) => {
    const matchesOccasion =
      filters.occasion === 'All' || item.occasions.includes(filters.occasion);
    const matchesType =
      filters.experienceType === 'All' || item.category === filters.experienceType;

    let matchesGuests = true;
    if (filters.guestCount === '4-6') {
      matchesGuests = item.minGuests <= 6 && item.maxGuests >= 4;
    } else if (filters.guestCount === '7-10') {
      matchesGuests = item.minGuests <= 10 && item.maxGuests >= 7;
    } else if (filters.guestCount === '11+') {
      matchesGuests = item.maxGuests >= 11;
    }

    return matchesOccasion && matchesType && matchesGuests;
  });
}
