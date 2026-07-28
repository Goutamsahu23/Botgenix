import type { ComponentType } from "react";
import type { IconProps } from "@/lib/icons";

type FeatureCardProps = {
  icon: ComponentType<IconProps>;
  iconWrapperClassName: string;
  iconClassName: string;
  title: string;
  description: string;
  footer: React.ReactNode;
  className?: string;
};

export function FeatureCard({
  icon: Icon,
  iconWrapperClassName,
  iconClassName,
  title,
  description,
  footer,
  className,
}: FeatureCardProps) {
  return (
    <article
      className={`flex flex-col rounded-2xl border border-neutral-200/80 bg-surface p-6 shadow-sm sm:p-8 ${className ?? ""}`}
    >
      <div
        className={`mb-5 flex size-11 items-center justify-center rounded-xl ${iconWrapperClassName}`}
      >
        <Icon className={iconClassName} />
      </div>

      <h3 className="font-headline text-title-lg text-neutral-900">{title}</h3>
      <p className="mt-2 flex-1 text-body-md leading-relaxed text-neutral-500">
        {description}
      </p>

      <div className="mt-6">{footer}</div>
    </article>
  );
}
