import { StarIcon } from "@/lib/icons";
import { testimonialContent } from "../../constants/testimonialContent";
import { StatCard } from "../ui/StatCard";

export function TestimonialSection() {
  return (
    <section className="relative overflow-hidden bg-neutral-950 py-16 lg:py-24">
      <div
        className="pointer-events-none absolute -top-24 right-0 size-[420px] rounded-full bg-primary-500/20 blur-3xl"
        aria-hidden
      />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <div className="flex items-center gap-1">
              {Array.from({ length: testimonialContent.rating }).map((_, index) => (
                <StarIcon key={index} className="text-secondary-400" />
              ))}
            </div>

            <blockquote className="mt-6 font-headline text-headline-md leading-snug text-white lg:text-headline-lg">
              &ldquo;{testimonialContent.quote}&rdquo;
            </blockquote>

            <div className="mt-8 flex items-center gap-3">
              <div
                className={`size-11 shrink-0 rounded-full bg-gradient-to-br ${testimonialContent.author.avatarGradient}`}
                aria-hidden
              />
              <div>
                <p className="font-headline text-title-sm font-semibold text-white">
                  {testimonialContent.author.name}
                </p>
                <p className="text-body-sm text-neutral-400">
                  {testimonialContent.author.role}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-5">
            {testimonialContent.stats.map((stat) => (
              <StatCard key={stat.label} {...stat} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
