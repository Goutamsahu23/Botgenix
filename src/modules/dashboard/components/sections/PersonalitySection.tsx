import {
  AlignLeftIcon,
  BotIcon,
  CheckIcon,
  SmileIcon,
  StarIcon,
} from "@/lib/icons";
import type { ToneIconKey } from "../../constants/customizationContent";
import { customizationContent } from "../../constants/customizationContent";

const toneIcons: Record<ToneIconKey, typeof StarIcon> = {
  star: StarIcon,
  smile: SmileIcon,
  alignLeft: AlignLeftIcon,
};

type ToneOptionProps = {
  label: string;
  icon: ToneIconKey;
  isSelected: boolean;
};

function ToneOption({ label, icon, isSelected }: ToneOptionProps) {
  const Icon = toneIcons[icon];

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors ${
        isSelected
          ? "bg-tertiary-50 text-tertiary-500"
          : "bg-neutral-50 text-neutral-700 hover:bg-neutral-100"
      }`}
    >
      <span
        className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
          isSelected
            ? "bg-tertiary-100 text-tertiary-500"
            : "bg-neutral-100 text-neutral-500"
        }`}
      >
        <Icon className="size-4" />
      </span>
      <span className="flex-1 text-body-sm font-medium">{label}</span>
      {isSelected ? <CheckIcon className="size-4 shrink-0" /> : null}
    </button>
  );
}

export function PersonalitySection() {
  const { personality } = customizationContent;
  const { assistantTone, welcomeMessage } = personality;

  return (
    <section className="rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm lg:p-6">
      <div className="mb-5 flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-tertiary-50 text-tertiary-500">
          <BotIcon className="size-4" />
        </div>
        <h2 className="font-headline text-title-md text-neutral-900">
          {personality.title}
        </h2>
      </div>

      <div className="space-y-6">
        <div>
          <p className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
            {assistantTone.label}
          </p>
          <div className="mt-3 flex flex-col gap-2">
            {assistantTone.options.map((option) => (
              <ToneOption
                key={option.id}
                label={option.label}
                icon={option.icon}
                isSelected={option.id === assistantTone.selected}
              />
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="welcome-message"
            className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase"
          >
            {welcomeMessage.label}
          </label>
          <textarea
            id="welcome-message"
            className="input mt-3 min-h-28 resize-none"
            defaultValue={welcomeMessage.value}
          />
        </div>
      </div>
    </section>
  );
}
