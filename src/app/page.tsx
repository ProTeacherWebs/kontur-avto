import { AboutStatsSection } from "@/components/site/AboutStatsSection";
import { BookingSection } from "@/components/site/BookingSection";
import { BrandStrip } from "@/components/site/BrandStrip";
import { DriveScrollShowcaseSection } from "@/components/site/DriveScrollShowcaseSection";
import { FaqSection } from "@/components/site/FaqSection";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { HeroSection } from "@/components/site/HeroSection";
import { InspectionChecklistSection } from "@/components/site/InspectionChecklistSection";
import { ProcessSection } from "@/components/site/ProcessSection";
import { ReviewsSection } from "@/components/site/ReviewsSection";
import { ServiceCalculatorSection } from "@/components/site/ServiceCalculatorSection";
import { ServicesSection } from "@/components/site/ServicesSection";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";
import { GiftRoadGameWidget } from "@/components/site/GiftRoadGameWidget";
import { SmoothScroll } from "@/components/scroll/SmoothScroll";
import { PROCESS_STEPS } from "@/data/default-content";
import { getPublicSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { settings, services, reviews, qaEntries } = await getPublicSiteData();

  return (
    <SmoothScroll>
      <div className="min-h-[100dvh] bg-[#0e131a] text-[#eef2f8]">
        <Header
          brandName={settings.contacts.brandName}
          primaryCta={settings.hero.primaryCta}
        />

        <main>
          <HeroSection hero={settings.hero} />
          <BrandStrip />
          <DriveScrollShowcaseSection />
          <ServicesSection services={services} />
          <ServiceCalculatorSection />
          <InspectionChecklistSection />
          <ProcessSection
            steps={PROCESS_STEPS}
            workshopImageUrl={settings.about.workshopImageUrl}
          />
          <AboutStatsSection about={settings.about} stats={settings.stats} />
          <ReviewsSection reviews={reviews} />
          <FaqSection entries={qaEntries} />
          <BookingSection contacts={settings.contacts} services={services} />
        </main>

        <Footer
          brandName={settings.contacts.brandName}
          address={settings.contacts.address}
        />

        <AssistantWidget
          initialQaEntries={qaEntries}
          services={services}
          contacts={settings.contacts}
        />

        <GiftRoadGameWidget />
      </div>
    </SmoothScroll>
  );
}
