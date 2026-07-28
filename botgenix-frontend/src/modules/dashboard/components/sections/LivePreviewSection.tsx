import {
  ArrowUpIcon,
  BotIcon,
  MoreVerticalIcon,
  PaperclipIcon,
  SparkleIcon,
} from "@/lib/icons";
import { customizationContent } from "../../constants/customizationContent";

export function LivePreviewSection() {
  const { livePreview } = customizationContent;

  return (
    <aside className="flex flex-col">
      <div className="mb-3 flex items-center gap-2">
        <span className="size-2 rounded-full bg-emerald-500" aria-hidden />
        <span className="text-label-sm font-semibold tracking-wider text-neutral-500 uppercase">
          {livePreview.badge}
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-surface shadow-sm">
        <div className="flex items-center gap-3 bg-primary-500 px-4 py-3 text-white">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/20">
            <BotIcon className="size-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-headline text-title-sm font-bold">
              {livePreview.botName}
            </p>
            <p className="truncate text-label-sm tracking-wide text-white/80 uppercase">
              {livePreview.botTagline}
            </p>
          </div>
          <button
            type="button"
            aria-label="Chat options"
            className="shrink-0 text-white/80 transition-colors hover:text-white"
          >
            <MoreVerticalIcon />
          </button>
        </div>

        <div className="space-y-4 bg-neutral-50 p-4">
          {livePreview.messages.map((message) =>
            message.role === "bot" ? (
              <div key={message.id} className="flex gap-2">
                <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-neutral-500">
                  <BotIcon className="size-3.5" />
                </div>
                <div className="max-w-[85%]">
                  <div className="rounded-2xl rounded-tl-sm bg-neutral-200 px-3 py-2.5 text-body-sm text-neutral-800">
                    {message.text}
                  </div>
                  <p className="mt-1 text-label-sm text-neutral-400">
                    {message.time}
                  </p>
                </div>
              </div>
            ) : (
              <div key={message.id} className="flex justify-end">
                <div className="max-w-[85%]">
                  <div className="rounded-2xl rounded-tr-sm bg-primary-500 px-3 py-2.5 text-body-sm text-white">
                    {message.text}
                  </div>
                  <p className="mt-1 text-right text-label-sm text-neutral-400">
                    {message.time}
                  </p>
                </div>
              </div>
            ),
          )}

          <div className="rounded-xl bg-tertiary-50 px-3 py-2.5">
            <p className="flex items-start gap-1.5 text-body-sm text-tertiary-600">
              <SparkleIcon className="mt-0.5 size-3.5 shrink-0" />
              <span>
                <span className="font-semibold uppercase">AI Insight:</span>{" "}
                {livePreview.insight}
              </span>
            </p>
          </div>

          <div className="flex gap-2">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-neutral-500">
              <BotIcon className="size-3.5" />
            </div>
            <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-neutral-200 px-3 py-2.5">
              <span className="size-1.5 animate-pulse rounded-full bg-neutral-400" />
              <span className="size-1.5 animate-pulse rounded-full bg-neutral-400 [animation-delay:150ms]" />
              <span className="size-1.5 animate-pulse rounded-full bg-neutral-400 [animation-delay:300ms]" />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-neutral-100 bg-surface p-3">
          <button
            type="button"
            aria-label="Attach file"
            className="shrink-0 text-neutral-400 transition-colors hover:text-neutral-600"
          >
            <PaperclipIcon />
          </button>
          <input
            type="text"
            readOnly
            placeholder={livePreview.inputPlaceholder}
            className="input flex-1 border-0 bg-neutral-50 py-2.5"
          />
          <button
            type="button"
            aria-label="Send message"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-500 text-white transition-colors hover:bg-primary-600"
          >
            <ArrowUpIcon />
          </button>
        </div>
      </div>
    </aside>
  );
}
