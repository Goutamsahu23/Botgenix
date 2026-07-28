import { SparkleIcon } from "@/lib/icons";
import { recommendationContent } from "../../constants/recommendationContent";
import { RecommendationDashboardPreview } from "../ui/RecommendationDashboardPreview";

export function RecommendationSection() {
  const highlightIndex = recommendationContent.description.indexOf(
    recommendationContent.highlight,
  );
  const descriptionBefore =
    highlightIndex >= 0
      ? recommendationContent.description.slice(0, highlightIndex)
      : recommendationContent.description;
  const descriptionAfter =
    highlightIndex >= 0
      ? recommendationContent.description.slice(
          highlightIndex + recommendationContent.highlight.length,
        )
      : "";

  return (
    <section className="bg-surface pb-16 lg:pb-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid items-center gap-8 overflow-hidden rounded-2xl bg-tertiary-500 p-6 lg:grid-cols-[1.1fr_1fr] lg:p-10">
          <div>
            <SparkleIcon className="text-white/80" />
            <h2 className="mt-3 font-headline text-title-lg text-white lg:text-headline-sm">
              {recommendationContent.title}
            </h2>
            <p className="mt-3 max-w-lg text-body-md leading-relaxed text-white/85">
              {descriptionBefore}
              {highlightIndex >= 0 ? (
                <span className="underline decoration-white/50 underline-offset-2">
                  {recommendationContent.highlight}
                </span>
              ) : null}
              {descriptionAfter}
            </p>
          </div>

          <RecommendationDashboardPreview />
        </div>
      </div>
    </section>
  );
}
