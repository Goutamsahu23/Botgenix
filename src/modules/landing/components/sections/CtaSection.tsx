import Link from "next/link";
import { ctaContent } from "../../constants/ctaContent";

export function CtaSection() {
  return (
    <section className="bg-surface py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="rounded-2xl bg-gradient-to-r from-primary-600 to-primary-400 px-6 py-12 text-center shadow-lg sm:px-10 lg:rounded-3xl lg:px-16 lg:py-16">
          <h2 className="mx-auto max-w-2xl font-headline text-headline-md text-white lg:text-headline-lg">
            {ctaContent.heading}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-body-lg text-white/80">
            {ctaContent.description}
          </p>
          <Link
            href={ctaContent.button.href}
            className="mt-8 inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 font-headline text-title-sm font-semibold text-primary-500 shadow-md transition-colors hover:bg-neutral-50"
          >
            {ctaContent.button.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
