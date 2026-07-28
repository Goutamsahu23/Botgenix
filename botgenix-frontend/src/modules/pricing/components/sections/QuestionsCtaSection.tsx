import Link from "next/link";
import { questionsCtaContent } from "../../constants/questionsCtaContent";

export function QuestionsCtaSection() {
  return (
    <section className="bg-surface pb-16 lg:pb-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="rounded-2xl bg-neutral-100 px-6 py-12 text-center sm:px-10 lg:px-16 lg:py-14">
          <h2 className="font-headline text-headline-sm text-neutral-900 lg:text-headline-md">
            {questionsCtaContent.heading}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-body-lg text-neutral-500">
            {questionsCtaContent.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={questionsCtaContent.primaryCta.href}
              className="btn btn-primary px-6 py-3 shadow-md"
            >
              {questionsCtaContent.primaryCta.label}
            </Link>
            <Link
              href={questionsCtaContent.secondaryCta.href}
              className="btn btn-outlined bg-surface px-6 py-3 shadow-sm"
            >
              {questionsCtaContent.secondaryCta.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
