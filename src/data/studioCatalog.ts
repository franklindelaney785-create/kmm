import type {
  SpaExperience,
  SpaPackage,
  SpaAddon,
  GalleryItem,
  EducationArticle,
  FaqItem,
} from '../lib/bookingEngine';

export const BUSINESS_INFO = {
  brandName: 'MASK & MINGLE LLC',
  shortName: 'MASK & MINGLE',
  tagline: 'Pamper. Party. Connect.',
  phone: '(925) 207-2046',
  phoneHref: 'tel:+19252072046',
  serviceArea: 'San Francisco Bay Area & East Bay',
  logoUrl: '/assets/aistudio/image_af63839c.png',
  founderExperienceYears: '20+ Years',
  founderTitle: 'Clinical Esthetician & Founder',
  emailDisplay: 'hello@maskandmingle.com',
  instagramHandle: '@maskandmingle.spa',
  responseExpectation: 'Within 24 hours',
  policyNote:
    'Rates and guest minimums below are editable studio estimates confirmed directly prior to your event.',
};

// Every visual asset below is strictly assigned ONCE across the entire site (zero duplicates).
export const HERO_MEDIA = {
  backgroundImageUrl: '/src/assets/images/luxury_spa_soiree_hero_1796474026305.jpg',
  posterUrl: '/src/assets/images/luxury_spa_soiree_hero_1796474026305.jpg',
};

export const SECTION_BACKDROPS = {
  experienceOverlay:
    'https://hiskin.care/cdn/shop/files/hero-mobile_01-0_1600x.jpg?v=1760385512',
  servicesOverlay:
    'https://hiskin.care/cdn/shop/files/1_487bd7b7-133e-4894-b145-cb645ab2b0d0.png?v=1753318869',
  packagesOverlay:
    'https://hiskin.care/cdn/shop/files/Media_3_09e76d2f-3b87-40b1-92f6-65c86ed379c1.png?v=1752140204',
  bookingOverlay:
    'https://hiskin.care/cdn/shop/files/image_2_3124f4e0-fe70-4d13-8907-7b037929ea61.png?v=1756194439',
  founderOverlay:
    'https://hiskin.care/cdn/shop/files/hero-desktop_01-0_1600x.jpg?v=1760385497',
  galleryOverlay:
    'https://hiskin.care/cdn/shop/files/BA_2.png_6.png?v=1752068359',
  contactOverlay:
    'https://hiskin.care/cdn/shop/files/Frame_6818167_2_e6876167-7356-407a-ab64-041487c6aa79.png?v=1755780973',
};

export const FOUNDER_STORY = {
  heading: '20+ Years of Clinical Skin Mastery.',
  portraitUrl: '/src/assets/images/clinical_esthetician_founder_1796472749717.jpg',
  quote:
    'Taking time to care for yourself is not a luxury—it is an essential part of overall well-being.',
  paragraphs: [
    'With over 20 years of experience as a Clinical Esthetician, I built MASK & MINGLE LLC to transform living rooms and private Bay Area venues into interactive skincare sanctuaries.',
    'Guests participate in hands-on facial masks, custom body scrub blending, manicure relaxation, and clinical skin-health guidance in an unhurried, celebratory setting.',
  ],
};

export const EXPERIENCE_PILLARS = [
  {
    id: 'education',
    title: 'Clinical Skincare Education',
    subtitle: 'Understand your barrier',
    description:
      'Practical esthetics guidance tailored to your skin type, demystifying ingredients without guesswork.',
    imageUrl:
      'https://hiskin.care/cdn/shop/files/Frame_6818152.png?v=1755850529',
  },
  {
    id: 'relaxation',
    title: 'Restorative Calm',
    subtitle: 'Unhurried hospitality',
    description:
      'Warm steam towels, ceramic mixing bowls, and botanical oils set an unhurried pace for every guest.',
    imageUrl:
      'https://hiskin.care/cdn/shop/files/Media_bccc571d-9682-4f57-b607-b3839115c9d5.png?v=1755771438',
  },
  {
    id: 'connection',
    title: 'Meaningful Connection',
    subtitle: 'Curated tablescape',
    description:
      'Birthdays, bridal mornings, and girls’ nights built around genuine laughter and shared self-care.',
    imageUrl: '/src/assets/images/spa_party_tablescape_1796472747955.jpg',
  },
  {
    id: 'confidence',
    title: 'Lasting Glow & Confidence',
    subtitle: 'Visible results',
    description:
      'Guests leave nourished, comfortable in their own skin, and equipped with simple daily rituals.',
    imageUrl:
      'https://hiskin.care/cdn/shop/files/d06634bfa4e487bbe6299d2296a03397e4ff647f.jpg?v=1754479684',
  },
];

export const INITIAL_EXPERIENCES: SpaExperience[] = [
  {
    id: 'diy-facial-mask',
    title: 'DIY Facial Mask & Skin Bar',
    category: 'Private Spa Parties',
    occasions: ['Birthday', 'Girls Night', 'Bridal'],
    description:
      'Guests analyze their complexion and mix tailored botanical clay and enzyme masks paired with warm steam towels.',
    highlights: [
      'Esthetics-guided skin assessment',
      'Individual ceramic bowls & fan brushes',
      'Warm steam towel & hydration finish',
    ],
    durationLabel: '90–120 Min',
    startingEstimate: 480,
    minGuests: 4,
    maxGuests: 16,
    imageUrl:
      'https://hiskin.care/cdn/shop/files/Media_1_2a399f54-5589-443f-8277-fa5672f738fb_1600x.png?v=1755771509',
    videoUrl:
      'https://hiskin.care/cdn/shop/videos/c/vp/0c58502c04da4c6e865763df1cd04efd/0c58502c04da4c6e865763df1cd04efd.SD-480p-0.9Mbps-55463766.mp4?v=0',
    posterUrl:
      'https://hiskin.care/cdn/shop/files/Media_1_2a399f54-5589-443f-8277-fa5672f738fb_1600x.png?v=1755771509',
  },
  {
    id: 'body-scrub-creation',
    title: 'Artisanal Body Scrub Creation',
    category: 'Group Skincare',
    occasions: ['Bridal', 'Baby Shower', 'Birthday'],
    description:
      'A hands-on apothecary bar blending rose clay, raw sugar crystals, sea salt, and cold-pressed botanical oils.',
    highlights: [
      'Rose clay, raw cane sugar & sea salt bases',
      'Cold-pressed jojoba & almond oils',
      'Custom apothecary take-home jars',
    ],
    durationLabel: '90 Min',
    startingEstimate: 520,
    minGuests: 4,
    maxGuests: 14,
    imageUrl: '/src/assets/images/botanical_scrub_bar_1796472749346.jpg',
  },
  {
    id: 'clinical-glow-sculpt',
    title: 'Clinical Glow & Facial Sculpting',
    category: 'Signature Facials',
    occasions: ['Bridal', 'Milestone', 'Corporate Wellness'],
    description:
      'Guided lymphatic massage, facial sculpting movement, and barrier-repair serum layering with cooling recovery globes.',
    highlights: [
      'Step-by-step facial sculpting ritual',
      'Clinical active ingredient walkthrough',
      'Cryo cooling recovery finish',
    ],
    durationLabel: '120 Min',
    startingEstimate: 780,
    minGuests: 6,
    maxGuests: 12,
    imageUrl:
      'https://hiskin.care/cdn/shop/files/Frame_6818167_1.png?v=1755779616',
    videoUrl:
      'https://hiskin.care/cdn/shop/videos/c/vp/5518bbff24cb44f882484d324ecb35c3/5518bbff24cb44f882484d324ecb35c3.SD-480p-1.0Mbps-55484113.mp4?v=0',
    posterUrl:
      'https://hiskin.care/cdn/shop/files/Frame_6818167_1.png?v=1755779616',
  },
  {
    id: 'manicure-relaxation',
    title: 'Manicure & Restorative Hand Lounge',
    category: 'Special Occasions',
    occasions: ['Girls Night', 'Baby Shower', 'Birthday'],
    description:
      'Soothing botanical hand exfoliation, warm towel wraps, cuticle nourishment, and curated nail care.',
    highlights: [
      'Warm botanical hand wrap & polish',
      'Rose quartz cuticle oil infusion',
      'Relaxed conversation lounge flow',
    ],
    durationLabel: '90–120 Min',
    startingEstimate: 560,
    minGuests: 4,
    maxGuests: 12,
    imageUrl: '/src/assets/images/manicure_hand_lounge_1796474027142.jpg',
  },
  {
    id: 'skincare-education-salon',
    title: 'Skincare Education Salon',
    category: 'Skincare Education',
    occasions: ['Corporate Wellness', 'Milestone', 'Girls Night'],
    description:
      'Interactive routine design workshop breaking down exfoliation balance, hydration layering, and barrier care.',
    highlights: [
      'Clinical skincare Q&A session',
      'Hands-on texture & layering practice',
      'Custom home-routine roadmap',
    ],
    durationLabel: '90 Min',
    startingEstimate: 620,
    minGuests: 6,
    maxGuests: 16,
    imageUrl:
      'https://hiskin.care/cdn/shop/files/Frame_6818152_1.png',
    videoUrl:
      'https://hiskin.care/cdn/shop/videos/c/vp/e3c7f4e625c44dedbc7275c2f05841ad/e3c7f4e625c44dedbc7275c2f05841ad.SD-480p-1.5Mbps-59670442.mp4',
    posterUrl:
      'https://hiskin.care/cdn/shop/files/Frame_6818152_1.png',
  },
];

export const INITIAL_PACKAGES: SpaPackage[] = [
  {
    id: 'intimate-gathering',
    name: 'Intimate Gathering',
    subtitle: 'Living Room Ritual',
    description: 'Cozy afternoons and close circles hosted effortlessly at home.',
    basePrice: 480,
    includedGuests: 4,
    minGuests: 4,
    maxGuests: 6,
    additionalGuestRate: 95,
    durationLabel: '90 Min',
    depositRate: 0.35,
    inclusions: [
      'Full mobile spa setup & rolled linens',
      'DIY Facial Mask or Body Scrub station',
      '20-year Clinical Esthetician coaching',
    ],
    pricingNote: 'Editable studio estimate',
  },
  {
    id: 'signature-experience',
    name: 'Signature Experience',
    subtitle: 'Curated Multi-Sensory Party',
    description: 'Our signature celebration uniting hands-on treatments and tailored skincare.',
    basePrice: 780,
    includedGuests: 6,
    minGuests: 6,
    maxGuests: 10,
    additionalGuestRate: 95,
    durationLabel: '2 Hours',
    depositRate: 0.35,
    featured: true,
    inclusions: [
      'Luxury tablescape & ceramic place settings',
      'Two hands-on activities (Mask + Scrub or Manicure)',
      'Personalized routine guidance & spa keepsakes',
    ],
    pricingNote: 'Editable studio estimate',
  },
  {
    id: 'grand-celebration',
    name: 'Grand Celebration',
    subtitle: 'Bridal, Milestone & Teams',
    description: 'Expansive mobile spa production designed for full guest lists.',
    basePrice: 1240,
    includedGuests: 10,
    minGuests: 10,
    maxGuests: 16,
    additionalGuestRate: 90,
    durationLabel: '2.5 Hours',
    depositRate: 0.35,
    inclusions: [
      'Complete dining-room spa tablescape styling',
      'DIY Mask, Body Scrub & Manicure stations',
      'Spa guest baskets & priority Bay Area travel',
    ],
    pricingNote: 'Editable studio estimate',
  },
];

export const INITIAL_ADDONS: SpaAddon[] = [
  {
    id: 'guest-baskets',
    name: 'Spa Guest Baskets',
    description: 'Rolled towels, silk headbands & take-home skincare essentials.',
    price: 24,
    pricingType: 'per_guest',
  },
  {
    id: 'body-scrub-station',
    name: 'Extra Body Scrub Mixing Bar',
    description: 'Rose clay, raw sugar crystals & glass jars for custom blends.',
    price: 18,
    pricingType: 'per_guest',
  },
  {
    id: 'floral-centerpieces',
    name: 'Floral Table Centerpieces',
    description: 'Fresh seasonal blooms & ambient table styling.',
    price: 110,
    pricingType: 'flat',
  },
  {
    id: 'sculpting-tools',
    name: 'Cooling Facial Globes',
    description: 'Guided facial sculpting tools integrated into your session.',
    price: 15,
    pricingType: 'per_guest',
  },
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'gal-mask-bowls',
    title: 'French Rose Clay Mixing Bowls',
    category: 'Products & Details',
    mediaType: 'image',
    src: '/src/assets/images/diy_facial_mask_bowls_1796474027692.jpg',
    aspect: 'landscape',
    caption: 'Custom-blended French rose clay masks and golden botanical oils prepared fresh per guest.',
  },
  {
    id: 'gal-video-studio',
    title: 'Live Facial Treatment Technique',
    category: 'Spa Experiences',
    mediaType: 'video',
    src: 'https://hiskin.care/cdn/shop/videos/c/vp/c365b42e698f49618be8f400876e139f/c365b42e698f49618be8f400876e139f.SD-480p-1.2Mbps-55484060.mp4?v=0',
    posterUrl:
      'https://hiskin.care/cdn/shop/files/Frame_6818167.png?v=1755779551',
    aspect: 'portrait',
    caption: 'Studio-grade facial care techniques brought straight to private Bay Area gatherings.',
  },
  {
    id: 'gal-guest-baskets',
    title: 'Curated Guest Welcome Baskets',
    category: 'Group Gatherings',
    mediaType: 'image',
    src: '/src/assets/images/spa_guest_baskets_1796474027218.jpg',
    aspect: 'landscape',
    caption: 'Woven guest welcome trays with waffle organic towels, silk spa headbands, and peonies.',
  },
  {
    id: 'gal-luminosity',
    title: 'Visible Barrier Luminosity',
    category: 'Skincare Moments',
    mediaType: 'image',
    src: 'https://hiskin.care/cdn/shop/files/BA_2.png',
    aspect: 'tall',
    caption: 'Calm, visibly hydrated skin results rooted in 20+ years of clinical formulation discipline.',
  },
  {
    id: 'gal-botanical-prep',
    title: 'Hydrating Serum Preparation',
    category: 'Products & Details',
    mediaType: 'image',
    src: 'https://hiskin.care/cdn/shop/files/Media_471c6dd5-ea05-4a6b-9c04-5575ea2eb4b4.png',
    aspect: 'portrait',
    caption: 'Targeted active serums layered carefully after gentle exfoliation.',
  },
  {
    id: 'gal-barrier-care',
    title: 'Custom Complexion Assessment',
    category: 'Behind the Scenes',
    mediaType: 'image',
    src: 'https://hiskin.care/cdn/shop/files/Media_81073bbc-da80-42ce-8195-bf5d1c366da1.png',
    aspect: 'landscape',
    caption: 'Every guest receives individualized guidance matched to their skin sensitivity.',
  },
  {
    id: 'gal-treatment-room',
    title: 'Tactile Spa Hospitality',
    category: 'Spa Experiences',
    mediaType: 'video',
    src: 'https://hiskin.care/cdn/shop/videos/c/vp/e3578243c5b34e84938fa55097d43f8c/e3578243c5b34e84938fa55097d43f8c.HD-720p-4.5Mbps-59670441.mp4?v=0',
    posterUrl:
      'https://hiskin.care/cdn/shop/files/image_3_b5ec9a8b-6857-4fc2-ba05-2ac21812a98f.png',
    aspect: 'portrait',
    caption: 'Warm, unhurried care that turns home gatherings into genuine sanctuaries.',
  },
  {
    id: 'gal-radiant-moment',
    title: 'After-Mask Dewy Glow',
    category: 'Skincare Moments',
    mediaType: 'image',
    src: 'https://hiskin.care/cdn/shop/files/image_4_1a82181b-9022-4367-9d85-cdba526ddf4b.png',
    aspect: 'portrait',
    caption: 'Balanced, radiant skin with zero harshness or downtime.',
  },
];

export const INITIAL_ARTICLES: EducationArticle[] = [
  {
    id: 'skin-barrier-basics',
    category: 'Skincare Basics',
    title: 'Protect Your Skin Barrier Before Exfoliating',
    excerpt: 'Why steady hydration outperforms harsh scrubbing every single time.',
    readTime: '3 min read',
    imageUrl: 'https://hiskin.care/cdn/shop/files/Frame_6818166.png?v=1755779504',
    paragraphs: [
      'Most dullness comes from over-exfoliation rather than under-cleansing. When the lipid barrier is calm and hydrated, light reflects naturally.',
      'During every MASK & MINGLE gathering, guests learn to read skin tightness signals so their daily routine becomes simpler and gentler.',
    ],
  },
  {
    id: 'rose-clay-vs-charcoal',
    category: 'Product Knowledge',
    title: 'When to Rinse a Clay Mask for Peak Hydration',
    excerpt: 'The tactile cue clinical estheticians watch for before removing clay.',
    readTime: '3 min read',
    imageUrl: 'https://hiskin.care/cdn/shop/files/Frame_6818167_2.png?v=1755780953',
    paragraphs: [
      'Never let mineral clay crack dry on your skin. Rinse with a warm damp steam towel while it is matte yet cool and pliable.',
      'Seal immediately with botanical mist and light facial oil to lock moisture in cleanly.',
    ],
  },
  {
    id: 'evening-lymphatic-ritual',
    category: 'Self-Care Rituals',
    title: 'Five Minutes of Facial Massage at Dusk',
    excerpt: 'Slow upward sweeps that release jaw tension and support glow.',
    readTime: '3 min read',
    imageUrl: 'https://hiskin.care/cdn/shop/files/Media_2_3f40d854-3629-40d0-9aea-e81824a2dfee.png?v=1755771530',
    paragraphs: [
      'Warming three drops of oil between your palms before pressing along the jawline turns routine application into restorative rest.',
    ],
  },
  {
    id: 'hosting-spa-gathering',
    category: 'Healthy Skin Habits',
    title: 'Preparing Your Space for a Mobile Spa Party',
    excerpt: 'A cleared dining table and warm water access are all you need.',
    readTime: '2 min read',
    imageUrl: 'https://hiskin.care/cdn/shop/files/image_2_1_a479f3ba-faca-4e00-8406-3946e051a3a2.png?v=1756194521',
    paragraphs: [
      'We bring the linens, ceramics, bowls, products, and setup directly to your Bay Area doorstep so hosts relax alongside friends.',
    ],
  },
];

export const INITIAL_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What is included in a MASK & MINGLE mobile spa party?',
    answer:
      'Every party brings a 20-year Clinical Esthetician to your home or venue with curated DIY facial masks, body scrub blending, manicure relaxation, warm linens, and skincare education.',
  },
  {
    id: 'faq-2',
    question: 'Which Bay Area locations do you travel to?',
    answer:
      'We serve the San Francisco Bay Area and East Bay (925 area code and surrounding cities). Travel details are confirmed after your event address is submitted.',
  },
  {
    id: 'faq-3',
    question: 'How many guests can join a gathering?',
    answer:
      'Packages support 4 to 16 guests, with custom group sizing available through our concierge inquiry form.',
  },
  {
    id: 'faq-4',
    question: 'How do deposits and online payments work?',
    answer:
      'You may reserve with a 35% deposit or pay in full. Until live Stripe merchant keys are connected by the owner, online bookings secure your slot with a confirmed reference.',
  },
  {
    id: 'faq-5',
    question: 'What do hosts need to have ready?',
    answer:
      'Simply a cleared table or seating area near warm water and standard power outlets. We bring the bowls, headbands, towels, and clinical formulas.',
  },
  {
    id: 'faq-6',
    question: 'Can we customize guest baskets or floral centerpieces?',
    answer:
      'Yes. Add Spa Guest Baskets, Body Scrub Bars, Cooling Globes, or Floral Centerpieces directly inside the booking configurator.',
  },
];
