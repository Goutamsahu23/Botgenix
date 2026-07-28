import "../landing.css";
import { FinalCtaSection } from "./sections/FinalCtaSection";
import { HeroSection } from "./sections/HeroSection";
import { IndustriesSection } from "./sections/IndustriesSection";
import { MagicFlowSection } from "./sections/MagicFlowSection";
import { OutcomesSection } from "./sections/OutcomesSection";
import { PainSection } from "./sections/PainSection";
import { PricingTeaserSection } from "./sections/PricingTeaserSection";
import { RagPipelineSection } from "./sections/RagPipelineSection";

export function LandingPage() {
  return (
    <div className="landing-page">
      <HeroSection />
      <PainSection />
      <MagicFlowSection />
      <RagPipelineSection />
      <OutcomesSection />
      <IndustriesSection />
      <PricingTeaserSection />
      <FinalCtaSection />
    </div>
  );
}
