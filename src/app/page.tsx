import { AboutStatsSection } from "@/components/site/AboutStatsSection";
import { BookingSection } from "@/components/site/BookingSection";
import { BrandStrip } from "@/components/site/BrandStrip";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { HeroSection } from "@/components/site/HeroSection";
import { ProcessSection } from "@/components/site/ProcessSection";
import { ReviewsSection } from "@/components/site/ReviewsSection";
import { ServicesSection } from "@/components/site/ServicesSection";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";
import {
  DEFAULT_QA_ENTRIES,
  DEFAULT_REVIEWS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  PROCESS_STEPS,
} from "@/data/default-content";

export default function HomePage() {
  return (
    <div className="min-h-[100dvh] bg-[#121316] text-[#edeef0]">
      <Header
        brandName={DEFAULT_SITE_SETTINGS.contacts.brandName}
        primaryCta={DEFAULT_SITE_SETTINGS.hero.primaryCta}
      />

      <main>
        <HeroSection hero={DEFAULT_SITE_SETTINGS.hero} />
        <BrandStrip />
        <ServicesSection services={DEFAULT_SERVICES} />
        <ProcessSection
          steps={PROCESS_STEPS}
          workshopImageUrl={DEFAULT_SITE_SETTINGS.about.workshopImageUrl}
        />
        <AboutStatsSection
          about={DEFAULT_SITE_SETTINGS.about}
          stats={DEFAULT_SITE_SETTINGS.stats}
        />
        <ReviewsSection reviews={DEFAULT_REVIEWS} />
        <BookingSection
          contacts={DEFAULT_SITE_SETTINGS.contacts}
          services={DEFAULT_SERVICES}
        />
      </main>

      <Footer
        brandName={DEFAULT_SITE_SETTINGS.contacts.brandName}
        address={DEFAULT_SITE_SETTINGS.contacts.address}
      />

      <AssistantWidget
        initialQaEntries={DEFAULT_QA_ENTRIES}
        services={DEFAULT_SERVICES}
        contacts={DEFAULT_SITE_SETTINGS.contacts}
      />
    </div>
  );
}
