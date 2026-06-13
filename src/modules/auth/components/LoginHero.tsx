import { BotIcon, SparkleIcon } from "@/lib/icons";

export function LoginHero() {
  return (
    <div className="relative hidden min-h-dvh overflow-hidden bg-primary-500 lg:block lg:h-full lg:min-h-0">
      <div
        className="pointer-events-none absolute -right-24 -bottom-24 size-[420px] rounded-full bg-white/10"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute right-32 bottom-32 size-64 rounded-full bg-white/5"
        aria-hidden
      />

      <div className="relative flex h-full min-h-dvh flex-col px-10 py-8 lg:min-h-0 xl:px-14">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-white/20">
            <BotIcon className="text-white" />
          </div>
          <span className="font-headline text-title-md font-bold text-white">
            Botgenix
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-center py-8">
          <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-label-sm font-semibold tracking-wider text-white/90 uppercase">
            <SparkleIcon className="text-white/90" />
            New version 4.0 available
          </span>

          <h1 className="max-w-lg font-headline text-headline-md leading-tight text-white">
            The Intelligent Layer for Your Digital Workspace.
          </h1>
          <p className="mt-4 max-w-md text-body-md text-white/80">
            Botgenix curates your knowledge base, automates complex workflows,
            and provides contextual AI insights with unparalleled precision.
            Experience the future of collaborative intelligence.
          </p>
        </div>

        <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="size-10 shrink-0 rounded-full bg-gradient-to-br from-primary-200 to-primary-400" />
            <div>
              <p className="font-headline text-title-sm font-semibold text-white">
                Elena Rodriguez
              </p>
              <p className="text-body-sm text-white/70">CTO at NexaStream</p>
            </div>
          </div>
          <p className="mt-3 text-body-sm leading-relaxed text-white/85 italic">
            &ldquo;Botgenix transformed our data silo into a living conversation.
            It&apos;s not just a chatbot; it&apos;s a strategic teammate.&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}
