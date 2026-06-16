import Link from "next/link";
import { SparkleIcon } from "@/lib/icons";

type AiInsightCardProps = {
  label: string;
  heading: string;
  description: string;
  cta: { label: string; href: string };
};

export function AiInsightCard({
  label,
  heading,
  description,
  cta,
}: AiInsightCardProps) {
  return (
    <article className="flex flex-col rounded-2xl bg-tertiary-500 p-5 text-white shadow-sm">
      <div className="flex items-center gap-1.5">
        <SparkleIcon className="text-white/90" />
        <span className="text-label-sm font-semibold tracking-wider uppercase">
          {label}
        </span>
      </div>
      <h3 className="mt-3 font-headline text-title-lg">{heading}</h3>
      <p className="mt-2 flex-1 text-body-sm text-white/85">{description}</p>
      <Link
        href={cta.href}
        className="mt-4 inline-flex w-fit rounded-xl bg-white/20 px-4 py-2 text-body-sm font-medium text-white transition-colors hover:bg-white/30"
      >
        {cta.label}
      </Link>
    </article>
  );
}
