import { BotIcon, MoonIcon, PencilIcon, PlusIcon, SunIcon } from "@/lib/icons";
import { customizationContent } from "../../constants/customizationContent";

type ColorSwatchPickerProps = {
  colors: readonly { id: string; value: string }[];
  selectedId: string;
};

function ColorSwatchPicker({ colors, selectedId }: ColorSwatchPickerProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {colors.map((color) => {
        const isSelected = color.id === selectedId;

        return (
          <button
            key={color.id}
            type="button"
            aria-label={`Brand color ${color.id}`}
            aria-pressed={isSelected}
            className={`size-9 rounded-full transition-transform ${
              isSelected ? "ring-2 ring-primary-500 ring-offset-2" : ""
            }`}
            style={{ backgroundColor: color.value }}
          />
        );
      })}
      <button
        type="button"
        aria-label="Add custom color"
        className="flex size-9 items-center justify-center rounded-full border-2 border-dashed border-neutral-300 text-neutral-400 transition-colors hover:border-neutral-400 hover:text-neutral-600"
      >
        <PlusIcon className="size-4" />
      </button>
    </div>
  );
}

type ThemeModeToggleProps = {
  options: readonly {
    id: string;
    label: string;
    icon: "sun" | "moon";
  }[];
  selected: string;
};

function ThemeModeToggle({ options, selected }: ThemeModeToggleProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map((option) => {
        const isSelected = option.id === selected;

        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-body-sm font-medium transition-colors ${
              isSelected
                ? "border-primary-500 bg-surface text-primary-500"
                : "border-transparent bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
            }`}
          >
            {option.icon === "sun" ? <SunIcon /> : <MoonIcon />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function AppearanceSection() {
  const { appearance } = customizationContent;
  const { brandColor, botLogo, themeMode } = appearance;

  return (
    <section className="rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm lg:p-6">
      <div className="mb-5 flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary-50 text-primary-500">
          <PencilIcon className="size-4" />
        </div>
        <h2 className="font-headline text-title-md text-neutral-900">
          {appearance.title}
        </h2>
      </div>

      <div className="space-y-6">
        <div>
          <p className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
            {brandColor.label}
          </p>
          <div className="mt-3">
            <ColorSwatchPicker
              colors={brandColor.colors}
              selectedId={brandColor.selectedId}
            />
          </div>
        </div>

        <div>
          <p className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
            {botLogo.label}
          </p>
          <div className="mt-3 flex items-center gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-500">
              <BotIcon className="size-8" />
            </div>
            <div>
              <button
                type="button"
                className="text-body-sm font-medium text-primary-500 transition-colors hover:text-primary-600"
              >
                {botLogo.changeLabel}
              </button>
              <p className="mt-1 text-body-sm text-neutral-400">
                {botLogo.hint}
              </p>
            </div>
          </div>
        </div>

        <div>
          <p className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
            {themeMode.label}
          </p>
          <div className="mt-3">
            <ThemeModeToggle
              options={themeMode.options}
              selected={themeMode.selected}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
