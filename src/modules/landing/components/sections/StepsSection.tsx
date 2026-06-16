import Link from "next/link";
import { ArrowRightIcon } from "@/lib/icons";
import { stepsContent } from "../../constants/stepsContent";
import { StepCard } from "../ui/StepCard";

export function StepsSection() {
  return (
    <section className="bg-surface py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <h2 className="font-headline text-headline-md text-neutral-900 lg:text-headline-lg">
              {stepsContent.heading}
            </h2>
            <p className="mt-3 text-body-lg text-neutral-500">
              {stepsContent.description}
            </p>
          </div>

          <Link
            href={stepsContent.documentationLink.href}
            className="inline-flex w-fit items-center gap-1.5 text-body-md font-medium text-primary-500 transition-colors hover:text-primary-600"
          >
            {stepsContent.documentationLink.label}
            <ArrowRightIcon />
          </Link>
        </div>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-8">
          {stepsContent.steps.map((item) => (
            <StepCard key={item.step} {...item} />
          ))}
        </div>
      </div>
    </section>
  );
}
