import { comparisonContent } from "../../constants/comparisonContent";
import { ComparisonTable } from "../ui/ComparisonTable";

export function FeatureComparisonSection() {
  return (
    <section className="bg-neutral-50 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <h2 className="text-center font-headline text-headline-sm text-neutral-900 lg:text-headline-md">
          {comparisonContent.heading}
        </h2>

        <div className="mt-10">
          <ComparisonTable />
        </div>
      </div>
    </section>
  );
}
