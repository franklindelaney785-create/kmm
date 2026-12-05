import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBookingPrice,
  validateBookingInput,
  validateInquiryInput,
  hasSlotConflict,
  generateBookingReference,
  filterExperiences,
  type SpaPackage,
  type SpaAddon,
  type SpaExperience,
} from './bookingEngine';

const samplePackage: SpaPackage = {
  id: 'signature',
  name: 'The Signature Experience',
  subtitle: 'Balanced group ritual',
  description: 'Curated mobile spa gathering',
  basePrice: 780,
  includedGuests: 6,
  minGuests: 6,
  maxGuests: 10,
  additionalGuestRate: 95,
  durationLabel: '2 Hours',
  depositRate: 0.35,
  inclusions: ['DIY Facial Masks', 'Skincare Education'],
  pricingNote: 'Customizable estimate',
};

const sampleAddons: SpaAddon[] = [
  {
    id: 'scrub-bar',
    name: 'Body Scrub Mixing Bar',
    description: 'Custom aromatic sugar & rose clay scrubs',
    price: 18,
    pricingType: 'per_guest',
  },
  {
    id: 'centerpieces',
    name: 'Floral Centerpieces',
    description: 'Botanical table arrangements',
    price: 110,
    pricingType: 'flat',
  },
];

test('calculates deposit and balance accurately with extra guests and addons', () => {
  const breakdown = calculateBookingPrice(samplePackage, 8, sampleAddons, 'deposit');
  // Base 780 + 2 extra guests * 95 (190) + per-guest 18*8 (144) + flat 110 = 1224
  assert.equal(breakdown.baseAmount, 780);
  assert.equal(breakdown.extraGuestsCount, 2);
  assert.equal(breakdown.extraGuestAmount, 190);
  assert.equal(breakdown.addonsAmount, 254);
  assert.equal(breakdown.totalAmount, 1224);
  assert.equal(breakdown.depositAmount, 428.4);
  assert.equal(breakdown.remainingBalance, 795.6);
  assert.equal(breakdown.amountDueNow, 428.4);
});

test('calculates full payment with zero remaining balance', () => {
  const breakdown = calculateBookingPrice(samplePackage, 6, [], 'full');
  assert.equal(breakdown.totalAmount, 780);
  assert.equal(breakdown.amountDueNow, 780);
  assert.equal(breakdown.remainingBalance, 0);
});

test('validates required booking fields and guest boundaries', () => {
  const invalid = validateBookingInput(
    {
      experienceId: '',
      packageId: 'signature',
      date: 'invalid',
      time: '',
      guestCount: 3,
      addonIds: [],
      paymentOption: 'deposit',
      fullName: 'A',
      email: 'bad-email',
      phone: '123',
      eventAddress: 'No',
      occasion: 'Birthday',
    },
    samplePackage
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.experienceId);
  assert.ok(invalid.errors.guestCount);
  assert.ok(invalid.errors.date);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.eventAddress);

  const valid = validateBookingInput(
    {
      experienceId: 'diy-masks',
      packageId: 'signature',
      date: '2026-12-20',
      time: '2:00 PM',
      guestCount: 8,
      addonIds: ['scrub-bar'],
      paymentOption: 'deposit',
      fullName: 'Elena Alvarez',
      email: 'elena@example.com',
      phone: '(925) 555-0192',
      eventAddress: '1420 Walnut Creek Blvd, Walnut Creek, CA',
      occasion: 'Birthday Gathering',
    },
    samplePackage
  );
  assert.equal(valid.valid, true);
});

test('detects slot conflicts only for active non-cancelled bookings', () => {
  const bookings = [
    { date: '2026-12-20', time: '2:00 PM', status: 'confirmed' as const },
    { date: '2026-12-21', time: '11:00 AM', status: 'cancelled' as const },
  ];
  assert.equal(hasSlotConflict(bookings, '2026-12-20', '2:00 PM'), true);
  assert.equal(hasSlotConflict(bookings, '2026-12-20', '5:30 PM'), false);
  assert.equal(hasSlotConflict(bookings, '2026-12-21', '11:00 AM'), false);
});

test('rejects inquiry submissions that trigger the spam honeypot', () => {
  const spam = validateInquiryInput({
    name: 'Test User',
    email: 'test@example.com',
    phone: '9252072046',
    occasion: 'Birthday',
    guestCount: '8',
    preferredDate: '2026-12-22',
    message: 'Looking to host a mobile spa party next month.',
    website: 'https://spam.example.com',
  });
  assert.equal(spam.valid, false);
});

test('generates deterministic booking reference', () => {
  assert.equal(generateBookingReference('2026-12-20', 7), 'MM-20261220-0007');
});

test('filters experiences by occasion, category, and guest count', () => {
  const list: SpaExperience[] = [
    {
      id: 'exp-1',
      title: 'DIY Facial Mask Lounge',
      category: 'Private Spa Parties',
      occasions: ['Birthday', 'Bridal'],
      description: 'Hands-on mask crafting.',
      highlights: ['Mask Bar'],
      durationLabel: '90 Min',
      startingEstimate: 480,
      minGuests: 4,
      maxGuests: 10,
      imageUrl: '/img1.jpg',
    },
    {
      id: 'exp-2',
      title: 'Grand Celebration',
      category: 'Special Occasions',
      occasions: ['Corporate Wellness'],
      description: 'Large group gathering.',
      highlights: ['Full Setup'],
      durationLabel: '150 Min',
      startingEstimate: 1240,
      minGuests: 10,
      maxGuests: 16,
      imageUrl: '/img2.jpg',
    },
  ];
  assert.equal(filterExperiences(list, { occasion: 'Bridal', experienceType: 'All', guestCount: 'All' }).length, 1);
  assert.equal(filterExperiences(list, { occasion: 'All', experienceType: 'All', guestCount: '11+' }).length, 1);
});
