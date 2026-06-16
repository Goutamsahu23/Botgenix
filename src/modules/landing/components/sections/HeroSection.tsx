import Link from "next/link";
import { SparkleIcon } from "@/lib/icons";
import { heroContent } from "../../constants/heroContent";
import { HeroVideo } from "../ui/HeroVideo";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-neutral-50">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-tertiary-50 px-3 py-1 text-label-sm font-semibold tracking-wider text-tertiary-600 uppercase">
            <SparkleIcon className="text-tertiary-500" />
            {heroContent.badge}
          </span>

          <h1 className="max-w-xl font-headline text-headline-lg leading-tight text-neutral-900 lg:text-[2.75rem] lg:leading-[1.15]">
            {heroContent.headline.prefix}
            <span className="text-primary-500">{heroContent.headline.highlight}</span>
          </h1>

          <p className="max-w-lg text-body-lg text-neutral-500">
            {heroContent.description}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={heroContent.primaryCta.href}
              className="btn btn-primary px-6 py-3 shadow-md"
            >
              {heroContent.primaryCta.label}
            </Link>
            <button type="button" className="btn btn-secondary px-6 py-3">
              {heroContent.secondaryCta.label}
            </button>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <div className="flex -space-x-2">
              {heroContent.teamAvatars.map((gradient, index) => (
                <div
                  key={gradient}
                  className={`size-9 rounded-full border-2 border-neutral-50 bg-gradient-to-br ${gradient}`}
                  aria-hidden
                  style={{ zIndex: heroContent.teamAvatars.length - index }}
                />
              ))}
            </div>
            <p className="text-body-md text-neutral-500">
              {heroContent.socialProof.prefix}
              <span className="font-semibold text-neutral-800">
                {heroContent.socialProof.count}
              </span>
              {heroContent.socialProof.suffix}
            </p>
          </div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <HeroVideo />
        </div>
      </div>
    </section>
  );
}
