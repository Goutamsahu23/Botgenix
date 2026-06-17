import { SmileIcon, SparkleIcon } from "@/lib/icons";
import { analyticsContent } from "../../constants/analyticsContent";

export function SentimentAnalysisSection() {
  const { sentiment } = analyticsContent;

  return (
    <section className="rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm lg:p-6">
      <h2 className="font-headline text-title-md text-neutral-900">
        {sentiment.title}
      </h2>

      <div className="mt-4 space-y-4">
        <div className="rounded-xl bg-emerald-50 p-4">
          <div className="flex items-start gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
              <SmileIcon className="size-4" />
            </div>
            <p className="text-body-sm italic text-emerald-800">
              &ldquo;{sentiment.feedback.quote}&rdquo;
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-primary-50 p-4">
          <div className="flex items-start gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-500">
              <SparkleIcon className="size-4" />
            </div>
            <div>
              <p className="text-body-sm font-semibold text-primary-700">
                {sentiment.takeaways.title}
              </p>
              <ul className="mt-2 space-y-1">
                {sentiment.takeaways.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-body-sm text-primary-600"
                  >
                    <span className="size-1.5 shrink-0 rounded-full bg-primary-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
