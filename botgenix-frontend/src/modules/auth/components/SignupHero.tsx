import Image from "next/image";
import Link from "next/link";
import { LayersIcon, SparkleIcon } from "@/lib/icons";

const avatars = [
  "bg-gradient-to-br from-primary-400 to-primary-600",
  "bg-gradient-to-br from-secondary-300 to-secondary-500",
  "bg-gradient-to-br from-tertiary-400 to-tertiary-600",
];

export function SignupHero() {
  return (
    <div className="relative hidden min-h-dvh lg:block lg:h-full lg:min-h-0">
      <div className="absolute inset-0 overflow-hidden">
        <Image
          src="/signup/signup-screen.png"
          alt=""
          fill
          priority
          className="object-cover"
          sizes="55vw"
        />
        <div className="absolute inset-0 bg-neutral-950/30" />
      </div>

      <div className="relative flex h-full min-h-dvh flex-col px-10 py-8 lg:min-h-0 xl:px-14">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary-500">
              <SparkleIcon className="text-white" />
            </div>
            <span className="font-headline text-title-md font-semibold text-white">
              Botgenix Studio
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-body-sm text-white/70">
              Already have an account?
            </span>
            <Link
              href="/login"
              className="rounded-xl bg-white px-4 py-2 text-body-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-100"
            >
              Log in
            </Link>
          </div>
        </div>

        <div className="mt-10 max-w-md rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary-400/20 text-secondary-300">
              <LayersIcon />
            </div>
            <div>
              <h3 className="font-headline text-title-sm font-semibold text-white">
                Infinite Knowledge Base
              </h3>
              <p className="mt-1 text-body-sm text-white/70">
                Upload documents, sync websites, or connect to Notion. Your AI
                learns in seconds.
              </p>
            </div>
          </div>

          <div className="mt-5">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/20">
              <div className="h-full w-[67%] rounded-full bg-secondary-400" />
            </div>
            <div className="mt-2 flex items-center justify-between text-label-sm font-medium tracking-wider text-white/60 uppercase">
              <span>Indexing resources</span>
              <span>67% complete</span>
            </div>
          </div>
        </div>

        <div className="mt-auto pb-4">
          <h2 className="max-w-lg font-headline text-headline-lg leading-[2.75rem] text-white">
            Curate intelligence with unrivaled precision.
          </h2>
          <p className="mt-3 max-w-md text-body-md text-white/70">
            The only AI platform designed for editorial clarity and
            enterprise-grade security.
          </p>

          <div className="mt-8 flex items-center gap-3">
            <div className="flex -space-x-2">
              {avatars.map((gradient) => (
                <div
                  key={gradient}
                  className={`size-9 rounded-full border-2 border-neutral-900/40 ${gradient}`}
                  aria-hidden
                />
              ))}
            </div>
            <div className="flex size-9 items-center justify-center rounded-full bg-primary-500 text-label-sm font-semibold text-white">
              +2k
            </div>
            <p className="max-w-xs text-body-sm text-white/70">
              Trusted by lead curators at top design studios worldwide
            </p>
          </div>
        </div>

        <div className="flex items-end justify-between border-t border-white/10 pt-6">
          <span className="text-label-sm tracking-wider text-white/40 uppercase">
            Botgenix Framework v4.3
          </span>

          <div className="flex items-center gap-6">
            <div className="flex gap-1.5" aria-hidden>
              <span className="size-2 rounded-full bg-primary-400" />
              <span className="size-2 rounded-full bg-white/30" />
              <span className="size-2 rounded-full bg-white/30" />
            </div>
            <span className="text-body-sm text-white/40">
              &copy; 2024 Botgenix AI. All rights reserved.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
