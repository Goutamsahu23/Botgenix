import { ChevronDownIcon } from "@/lib/icons";

type SettingsSelectProps = {
  value: string;
  options: readonly string[];
  id: string;
};

export function SettingsSelect({ value, options, id }: SettingsSelectProps) {
  return (
    <div className="relative">
      <select
        id={id}
        defaultValue={value}
        className="input w-full appearance-none py-2.5 pr-10 text-body-sm"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-neutral-400" />
    </div>
  );
}
