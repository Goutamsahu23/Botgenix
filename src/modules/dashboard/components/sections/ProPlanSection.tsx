import Link from "next/link";
import { AwardIcon } from "@/lib/icons";
import { settingsContent } from "../../constants/settingsContent";

export function ProPlanSection() {
  const { proPlan } = settingsContent;

  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 p-5 text-white shadow-sm lg:p-6">
      <AwardIcon className="pointer-events-none absolute -right-2 -bottom-2 text-white/10" />

      <h2 className="font-headline text-title-lg">{proPlan.title}</h2>
      <p className="mt-2 text-body-sm text-white/80">{proPlan.description}</p>

      <p className="mt-6 font-headline text-headline-md">
        {proPlan.price}
        <span className="text-body-md font-normal text-white/70">
          {proPlan.period}
        </span>
      </p>

      <Link
        href={proPlan.cta.href}
        className="mt-4 inline-flex rounded-xl bg-white px-4 py-2.5 text-body-sm font-medium text-primary-500 transition-colors hover:bg-white/90"
      >
        {proPlan.cta.label}
      </Link>
    </section>
  );
}
