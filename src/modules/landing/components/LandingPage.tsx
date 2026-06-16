import { CtaSection } from "./sections/CtaSection";
import { FeaturesSection } from "./sections/FeaturesSection";
import { HeroSection } from "./sections/HeroSection";
import { StepsSection } from "./sections/StepsSection";
import { TestimonialSection } from "./sections/TestimonialSection";

export function LandingPage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <StepsSection />
      <TestimonialSection />
      <CtaSection />
    </>
  );
}
