import Image from "next/image";
import { ShieldIcon } from "@/lib/icons";

export function OrganizationSetupHero() {
  return (
    <div className="org-hero-height relative hidden w-full shrink-0 overflow-hidden rounded-3xl lg:block lg:w-[340px]">
      <Image
        src="/signup/signup-screen.png"
        alt=""
        fill
        priority
        className="object-cover"
        sizes="380px"
      />
      <div className="absolute inset-0 bg-neutral-950/50" />

      <div className="relative flex h-full flex-col justify-end p-10">
        <div className="mb-6 flex items-center gap-2">
          <span className="h-px w-8 bg-primary-400" />
          <span className="text-label-sm font-semibold tracking-[0.2em] text-white/80 uppercase">
            Synthetix Flux
          </span>
        </div>

        <blockquote className="max-w-sm font-headline text-headline-sm leading-snug text-white">
          &ldquo;The smartest way to scale organizational knowledge.&rdquo;
        </blockquote>

        <div className="mt-8 flex items-center gap-2 text-label-sm font-medium tracking-wider text-white/60 uppercase">
          <ShieldIcon className="text-white/70" />
          Enterprise grade AI
        </div>
      </div>
    </div>
  );
}
