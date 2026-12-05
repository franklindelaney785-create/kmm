import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import dotenv from 'dotenv';
import {
  calculateBookingPrice,
  generateBookingReference,
  hasSlotConflict,
  validateBookingInput,
  validateInquiryInput,
  type BookingInput,
  type BookingRecord,
  type FaqItem,
  type InquiryInput,
  type SpaAddon,
  type SpaPackage,
} from '../lib/bookingEngine.ts';
import {
  BUSINESS_INFO,
  INITIAL_ADDONS,
  INITIAL_ARTICLES,
  INITIAL_EXPERIENCES,
  INITIAL_FAQS,
  INITIAL_GALLERY,
  INITIAL_PACKAGES,
} from '../data/studioCatalog.ts';

dotenv.config();

interface StoredInquiry extends InquiryInput {
  reference: string;
  createdAt: string;
}

interface StudioStore {
  packages: SpaPackage[];
  addons: SpaAddon[];
  faqs: FaqItem[];
  bookings: BookingRecord[];
  inquiries: StoredInquiry[];
  blockedDates: string[];
  ownerPasscodeHash: string | null;
  bookingSeq: number;
  inquirySeq: number;
}

const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'mask-and-mingle-data')
  : path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'studio-store.json');
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const DEFAULT_TIME_SLOTS = ['10:30 AM', '2:00 PM', '5:30 PM'];

function createDefaultStore(): StudioStore {
  return {
    packages: structuredClone(INITIAL_PACKAGES),
    addons: structuredClone(INITIAL_ADDONS),
    faqs: structuredClone(INITIAL_FAQS),
    bookings: [],
    inquiries: [],
    blockedDates: [],
    ownerPasscodeHash: null,
    bookingSeq: 1,
    inquirySeq: 1,
  };
}

function loadStore(): StudioStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const fresh = createDefaultStore();
      fs.writeFileSync(STORE_PATH, JSON.stringify(fresh, null, 2), 'utf8');
      return fresh;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StudioStore>;
    return {
      ...createDefaultStore(),
      ...parsed,
    };
  } catch {
    return createDefaultStore();
  }
}

function saveStore(store: StudioStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch {
    // Keep serving gracefully even on read-only serverless filesystems
  }
}

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(passcode: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signSessionToken(): string {
  const payload = JSON.stringify({
    role: 'owner',
    exp: Date.now() + 1000 * 60 * 60 * 12,
    nonce: crypto.randomBytes(8).toString('hex'),
  });
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'owner' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function getUpcomingDates(days = 28): string[] {
  const dates: string[] = [];
  const base = new Date();
  for (let i = 2; i <= days + 1; i += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    dates.push(`${yyyy}-${mm}-${dd}`);
  }
  return dates;
}

function requireOwnerAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || !verifySessionToken(token)) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }
  next();
}

export function createStudioApp(): Express {
  const app = express();
  const store = loadStore();

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/catalog', (_req, res) => {
    const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);
    res.json({
      businessInfo: BUSINESS_INFO,
      experiences: INITIAL_EXPERIENCES,
      packages: store.packages,
      addons: store.addons,
      gallery: INITIAL_GALLERY,
      articles: INITIAL_ARTICLES,
      faqs: store.faqs,
      paymentGateway: {
        stripeConfigured,
        mode: stripeConfigured ? 'live' : 'awaiting_configuration',
      },
    });
  });

  app.get('/api/availability/dates', (_req, res) => {
    const dates = getUpcomingDates(28).map((date) => {
      const isBlocked = store.blockedDates.includes(date);
      const openSlots = isBlocked
        ? 0
        : DEFAULT_TIME_SLOTS.filter((time) => !hasSlotConflict(store.bookings, date, time)).length;
      return {
        date,
        openSlots,
        isBlocked,
      };
    });
    res.json({ dates });
  });

  app.get('/api/availability', (req, res) => {
    const date = typeof req.query.date === 'string' ? req.query.date.trim() : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Valid YYYY-MM-DD date is required.' });
      return;
    }
    const isBlocked = store.blockedDates.includes(date);
    const slots = DEFAULT_TIME_SLOTS.map((time) => ({
      time,
      available: !isBlocked && !hasSlotConflict(store.bookings, date, time),
    }));
    res.json({ date, isBlocked, slots });
  });

  app.post('/api/bookings', async (req, res) => {
    const payload = req.body as BookingInput;
    const pkg = store.packages.find((p) => p.id === payload?.packageId);
    const experience = INITIAL_EXPERIENCES.find((e) => e.id === payload?.experienceId);

    const validation = validateBookingInput(payload, pkg);
    if (!validation.valid || !pkg || !experience) {
      res.status(400).json({
        error: 'Please review the highlighted booking fields.',
        errors: validation.errors,
      });
      return;
    }

    if (store.blockedDates.includes(payload.date)) {
      res.status(409).json({ error: 'Selected date is currently unavailable.' });
      return;
    }

    if (hasSlotConflict(store.bookings, payload.date, payload.time)) {
      res.status(409).json({
        error: 'That date and time slot has just been reserved. Please choose another opening.',
      });
      return;
    }

    const selectedAddons = store.addons.filter((addon) =>
      Array.isArray(payload.addonIds) ? payload.addonIds.includes(addon.id) : false
    );

    const paymentOption = payload.paymentOption === 'full' ? 'full' : 'deposit';
    const pricing = calculateBookingPrice(pkg, payload.guestCount, selectedAddons, paymentOption);
    const reference = generateBookingReference(payload.date, store.bookingSeq);
    store.bookingSeq += 1;

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    let checkoutUrl: string | null = null;

    if (stripeKey) {
      try {
        const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
        const params = new URLSearchParams();
        params.append('mode', 'payment');
        params.append('success_url', `${origin}/?booking_ref=${encodeURIComponent(reference)}&checkout=success`);
        params.append('cancel_url', `${origin}/?booking_ref=${encodeURIComponent(reference)}&checkout=cancelled`);
        params.append('customer_email', payload.email.trim());
        params.append('line_items[0][quantity]', '1');
        params.append('line_items[0][price_data][currency]', 'usd');
        params.append('line_items[0][price_data][unit_amount]', String(Math.round(pricing.amountDueNow * 100)));
        params.append(
          'line_items[0][price_data][product_data][name]',
          `${pkg.name} — ${experience.title} (${paymentOption === 'full' ? 'Full Payment' : 'Reservation Deposit'})`
        );

        const stripeResp = await fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${stripeKey}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        });
        if (stripeResp.ok) {
          const session = (await stripeResp.json()) as { url?: string };
          checkoutUrl = session.url || null;
        }
      } catch {
        checkoutUrl = null;
      }
    }

    const record: BookingRecord = {
      reference,
      experienceId: experience.id,
      experienceTitle: experience.title,
      packageId: pkg.id,
      packageName: pkg.name,
      date: payload.date,
      time: payload.time,
      guestCount: Number(payload.guestCount),
      addonIds: selectedAddons.map((a) => a.id),
      addonNames: selectedAddons.map((a) => a.name),
      paymentOption,
      paymentStatus: 'awaiting_gateway_configuration',
      pricing,
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      eventAddress: payload.eventAddress.trim(),
      occasion: (payload.occasion || 'Private Gathering').trim(),
      notes: (payload.notes || '').trim(),
      status: 'confirmed_pending_payment_setup',
      createdAt: new Date().toISOString(),
    };

    store.bookings.push(record);
    saveStore(store);

    res.status(201).json({
      booking: record,
      checkoutUrl,
      paymentGatewayMode: stripeKey ? 'live' : 'awaiting_configuration',
    });
  });

  app.get('/api/bookings/:reference', (req, res) => {
    const ref = req.params.reference;
    const found = store.bookings.find((b) => b.reference === ref);
    if (!found) {
      res.status(404).json({ error: 'Booking reference not found.' });
      return;
    }
    res.json({ booking: found });
  });

  app.post('/api/inquiries', (req, res) => {
    const payload = req.body as InquiryInput;
    const validation = validateInquiryInput(payload);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Please check the inquiry fields.',
        errors: validation.errors,
      });
      return;
    }

    const reference = `INQ-${String(store.inquirySeq).padStart(4, '0')}`;
    store.inquirySeq += 1;

    const entry: StoredInquiry = {
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: (payload.phone || '').trim(),
      occasion: (payload.occasion || 'Custom Spa Party').trim(),
      guestCount: (payload.guestCount || '').trim(),
      preferredDate: (payload.preferredDate || '').trim(),
      message: payload.message.trim(),
      reference,
      createdAt: new Date().toISOString(),
    };

    store.inquiries.push(entry);
    saveStore(store);

    res.status(201).json({
      inquiry: entry,
      message: 'Your inquiry has been received by MASK & MINGLE LLC.',
    });
  });

  // Owner Studio Auth & Management
  app.get('/api/studio/auth-status', (_req, res) => {
    const envPasscode = process.env.OWNER_STUDIO_PASSCODE?.trim();
    res.json({
      configured: Boolean(envPasscode || store.ownerPasscodeHash),
      envManaged: Boolean(envPasscode),
    });
  });

  app.post('/api/studio/claim-passcode', (req, res) => {
    const envPasscode = process.env.OWNER_STUDIO_PASSCODE?.trim();
    if (envPasscode || store.ownerPasscodeHash) {
      res.status(409).json({ error: 'Studio passcode has already been configured.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6) {
      res.status(400).json({ error: 'Choose a passcode of at least 6 characters.' });
      return;
    }
    store.ownerPasscodeHash = hashPasscode(passcode);
    saveStore(store);
    res.json({ token: signSessionToken() });
  });

  app.post('/api/studio/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const envPasscode = process.env.OWNER_STUDIO_PASSCODE?.trim();

    let valid = false;
    if (envPasscode) {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envPasscode);
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (store.ownerPasscodeHash) {
      valid = verifyPasscodeHash(passcode, store.ownerPasscodeHash);
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid studio passcode.' });
      return;
    }
    res.json({ token: signSessionToken() });
  });

  app.get('/api/studio/dashboard', requireOwnerAuth, (_req, res) => {
    res.json({
      bookings: store.bookings,
      inquiries: store.inquiries,
      packages: store.packages,
      blockedDates: store.blockedDates,
    });
  });

  app.patch('/api/studio/packages/:id', requireOwnerAuth, (req, res) => {
    const pkg = store.packages.find((p) => p.id === req.params.id);
    if (!pkg) {
      res.status(404).json({ error: 'Package not found.' });
      return;
    }
    const { basePrice, additionalGuestRate, durationLabel } = req.body as Partial<SpaPackage>;
    if (typeof basePrice === 'number' && basePrice > 0) pkg.basePrice = basePrice;
    if (typeof additionalGuestRate === 'number' && additionalGuestRate >= 0) {
      pkg.additionalGuestRate = additionalGuestRate;
    }
    if (typeof durationLabel === 'string' && durationLabel.trim().length > 0) {
      pkg.durationLabel = durationLabel.trim();
    }
    saveStore(store);
    res.json({ package: pkg });
  });

  app.post('/api/studio/blocked-dates', requireOwnerAuth, (req, res) => {
    const date = typeof req.body?.date === 'string' ? req.body.date.trim() : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Valid YYYY-MM-DD date is required.' });
      return;
    }
    const idx = store.blockedDates.indexOf(date);
    if (idx >= 0) {
      store.blockedDates.splice(idx, 1);
    } else {
      store.blockedDates.push(date);
    }
    saveStore(store);
    res.json({ blockedDates: store.blockedDates });
  });

  return app;
}
