import { useCallback, useEffect, useState } from 'react';
import {
  INITIAL_ADDONS,
  INITIAL_ARTICLES,
  INITIAL_EXPERIENCES,
  INITIAL_FAQS,
  INITIAL_GALLERY,
  INITIAL_PACKAGES,
} from './data/studioCatalog';
import type {
  EducationArticle,
  FaqItem,
  GalleryItem,
  SpaAddon,
  SpaExperience,
  SpaPackage,
} from './lib/bookingEngine';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ServicesDiscovery } from './components/ServicesDiscovery';
import { PackagesSection } from './components/PackagesSection';
import { BookingStudio } from './components/BookingStudio';
import { FounderSection } from './components/FounderSection';
import { GallerySection } from './components/GallerySection';
import { FaqAndContact } from './components/FaqAndContact';
import { FooterSection } from './components/FooterSection';
import { FloatingBookingBar } from './components/FloatingBookingBar';
import { OwnerStudioModal } from './components/OwnerStudioModal';

interface CatalogResponse {
  experiences: SpaExperience[];
  packages: SpaPackage[];
  addons: SpaAddon[];
  gallery: GalleryItem[];
  articles: EducationArticle[];
  faqs: FaqItem[];
  paymentGateway: {
    stripeConfigured: boolean;
    mode: string;
  };
}

export default function App() {
  const [experiences, setExperiences] = useState<SpaExperience[]>(INITIAL_EXPERIENCES);
  const [packages, setPackages] = useState<SpaPackage[]>(INITIAL_PACKAGES);
  const [addons, setAddons] = useState<SpaAddon[]>(INITIAL_ADDONS);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [articles, setArticles] = useState<EducationArticle[]>(INITIAL_ARTICLES);
  const [faqs, setFaqs] = useState<FaqItem[]>(INITIAL_FAQS);
  const [paymentGateway, setPaymentGateway] = useState({
    stripeConfigured: false,
    mode: 'awaiting_configuration',
  });

  const [selectedExperienceId, setSelectedExperienceId] = useState(
    INITIAL_EXPERIENCES[0]?.id || ''
  );
  const [selectedPackageId, setSelectedPackageId] = useState(
    INITIAL_PACKAGES[1]?.id || INITIAL_PACKAGES[0]?.id || ''
  );
  const [ownerModalOpen, setOwnerModalOpen] = useState(false);

  const loadCatalog = useCallback(async () => {
    try {
      const resp = await fetch('/api/catalog');
      if (!resp.ok) return;
      const data = (await resp.json()) as CatalogResponse;
      if (data.experiences?.length) setExperiences(data.experiences);
      if (data.packages?.length) setPackages(data.packages);
      if (data.addons?.length) setAddons(data.addons);
      if (data.gallery?.length) setGallery(data.gallery);
      if (data.articles?.length) setArticles(data.articles);
      if (data.faqs?.length) setFaqs(data.faqs);
      if (data.paymentGateway) setPaymentGateway(data.paymentGateway);
    } catch {
      // Fallback to bundled catalog if offline
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectExperienceAndBook = (experienceId: string) => {
    setSelectedExperienceId(experienceId);
    scrollToSection('booking');
  };

  const handleSelectPackageAndBook = (packageId: string) => {
    setSelectedPackageId(packageId);
    scrollToSection('booking');
  };

  return (
    <div className="min-h-screen bg-[#110F10] text-[#F7F3EE]">
      <Navbar onBookClick={() => scrollToSection('booking')} />

      <main>
        <HeroSection
          onExploreClick={() => scrollToSection('experience')}
          onBookClick={() => scrollToSection('booking')}
        />

        <ExperienceSection />

        <ServicesDiscovery
          experiences={experiences}
          onSelectExperience={handleSelectExperienceAndBook}
        />

        <PackagesSection
          packages={packages}
          selectedPackageId={selectedPackageId}
          onSelectPackage={handleSelectPackageAndBook}
        />

        <BookingStudio
          experiences={experiences}
          packages={packages}
          addons={addons}
          selectedExperienceId={selectedExperienceId}
          selectedPackageId={selectedPackageId}
          paymentGateway={paymentGateway}
          onExperienceChange={setSelectedExperienceId}
          onPackageChange={setSelectedPackageId}
        />

        <FounderSection articles={articles} />

        <GallerySection items={gallery} />

        <FaqAndContact faqs={faqs} />
      </main>

      <FooterSection
        onBookClick={() => scrollToSection('booking')}
        onOpenOwnerModal={() => setOwnerModalOpen(true)}
      />

      <FloatingBookingBar onBookClick={() => scrollToSection('booking')} />

      <OwnerStudioModal
        open={ownerModalOpen}
        onClose={() => setOwnerModalOpen(false)}
        onCatalogUpdated={loadCatalog}
      />
    </div>
  );
}
