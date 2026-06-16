"use client";

import { useState } from "react";
import { pricingPlansContent } from "../../constants/plansContent";
import { PricingCard } from "../ui/PricingCard";
import { FeatureComparisonSection } from "./FeatureComparisonSection";
import { PricingHeaderSection } from "./PricingHeaderSection";
import { QuestionsCtaSection } from "./QuestionsCtaSection";
import { RecommendationSection } from "./RecommendationSection";

export function PricingPlansSection() {
  const [isAnnual, setIsAnnual] = useState(true);

  return (
    <>
      <PricingHeaderSection
        isAnnual={isAnnual}
        onBillingChange={setIsAnnual}
      />

      <section className="bg-surface pb-16 lg:pb-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-6 xl:grid-cols-5">
            {pricingPlansContent.plans.map((plan, index) => (
              <div
                key={plan.id}
                className={
                  index < 3
                    ? "lg:col-span-2 xl:col-span-1"
                    : "lg:col-span-3 xl:col-span-1"
                }
              >
                <PricingCard plan={plan} isAnnual={isAnnual} />
              </div>
            ))}
          </div>
        </div>
      </section>
      <RecommendationSection />
      <FeatureComparisonSection />

      <QuestionsCtaSection />
    </>
  );
}
