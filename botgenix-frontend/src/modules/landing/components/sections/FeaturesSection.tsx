import type { ComponentType } from "react";
import {
  ClockIcon,
  DatabaseIcon,
  FileTextIcon,
  GlobeIcon,
  HelpCircleIcon,
  NetworkIcon,
  SparkleIcon,
} from "@/lib/icons";
import type { IconProps } from "@/lib/icons";
import {
  featuresContent,
  type FeatureIconKey,
  type SourceTagIconKey,
} from "../../constants/featuresContent";
import { FeatureCard } from "../ui/FeatureCard";
import { FeatureDashboardPreview } from "../ui/FeatureDashboardPreview";

const featureIcons: Record<FeatureIconKey, ComponentType<IconProps>> = {
  database: DatabaseIcon,
  clock: ClockIcon,
  network: NetworkIcon,
  sparkle: SparkleIcon,
};

const sourceTagIcons: Record<SourceTagIconKey, ComponentType<IconProps>> = {
  fileText: FileTextIcon,
  globe: GlobeIcon,
  helpCircle: HelpCircleIcon,
};

function renderFeatureFooter(footer: (typeof featuresContent.cards)[number]["footer"]) {
  switch (footer) {
    case "sourceTags":
      return (
        <div className="flex flex-wrap gap-2">
          {featuresContent.sourceTags.map(({ label, icon }) => {
            const Icon = sourceTagIcons[icon];
            return (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-body-sm text-neutral-600"
              >
                <Icon className="text-neutral-400" />
                {label}
              </span>
            );
          })}
        </div>
      );
    case "responseTime":
      return (
        <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3">
          <span className="text-body-sm text-neutral-500">
            {featuresContent.responseTime.label}
          </span>
          <span className="font-headline text-title-sm font-semibold text-primary-500">
            {featuresContent.responseTime.value}
          </span>
        </div>
      );
    case "conversion":
      return (
        <div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-tertiary-100"
            role="progressbar"
            aria-valuenow={featuresContent.conversion.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Conversion rate increase"
          >
            <div
              className="h-full rounded-full bg-tertiary-500"
              style={{ width: `${featuresContent.conversion.progress}%` }}
            />
          </div>
          <p className="mt-2 text-body-sm text-neutral-500">
            {featuresContent.conversion.label}{" "}
            <span className="font-semibold text-tertiary-600">
              {featuresContent.conversion.value}
            </span>
          </p>
        </div>
      );
    case "dashboard":
      return <FeatureDashboardPreview />;
  }
}

export function FeaturesSection() {
  return (
    <section className="bg-neutral-50 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-headline text-headline-md text-neutral-900 lg:text-headline-lg">
            {featuresContent.heading}
          </h2>
          <p className="mt-4 text-body-lg text-neutral-500">
            {featuresContent.description}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-10 lg:mt-16 lg:gap-6">
          {featuresContent.cards.map((card) => {
            const Icon = featureIcons[card.icon];
            return (
              <FeatureCard
                key={card.id}
                className={card.colSpan === 6 ? "md:col-span-6" : "md:col-span-4"}
                icon={Icon}
                iconWrapperClassName={card.iconWrapperClassName}
                iconClassName={card.iconClassName}
                title={card.title}
                description={card.description}
                footer={renderFeatureFooter(card.footer)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
