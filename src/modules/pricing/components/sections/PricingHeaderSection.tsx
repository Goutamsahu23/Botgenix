import { SparkleIcon } from "@/lib/icons";
import { pricingHeaderContent } from "../../constants/headerContent";
import { BillingToggle } from "../ui/BillingToggle";

type PricingHeaderSectionProps = {
  isAnnual: boolean;
  onBillingChange: (isAnnual: boolean) => void;
};

export function PricingHeaderSection({
  isAnnual,
  onBillingChange,
}: PricingHeaderSectionProps) {
  const { badge, heading, description, billingToggle } = pricingHeaderContent;

  return (
    <section className="bg-surface pt-16 pb-8 lg:pt-24">
      <div className="mx-auto max-w-3xl px-6 text-center lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-tertiary-50 px-3 py-1 text-label-sm font-semibold tracking-wider text-tertiary-600 uppercase">
          <SparkleIcon className="text-tertiary-500" />
          {badge}
        </span>

        <h1 className="mt-5 font-headline text-headline-md text-neutral-900 lg:text-headline-lg">
          {heading.prefix}
          <span className="bg-gradient-to-r from-primary-500 to-tertiary-500 bg-clip-text text-transparent">
            {heading.highlight}
          </span>
        </h1>

        <p className="mt-4 text-body-lg text-neutral-500">{description}</p>

        <div className="mt-8">
          <BillingToggle
            isAnnual={isAnnual}
            onChange={onBillingChange}
            monthlyLabel={billingToggle.monthly}
            annualLabel={billingToggle.annual}
            discountLabel={billingToggle.annualDiscount}
          />
        </div>
      </div>
    </section>
  );
}
