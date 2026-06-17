import { settingsContent } from "../../constants/settingsContent";

export function SettingsIntroSection() {
  const { intro } = settingsContent;

  return (
    <section>
      <h2 className="font-headline text-title-lg text-neutral-900">
        {intro.title}
      </h2>
      <p className="mt-1 text-body-md text-neutral-500">{intro.subtitle}</p>
    </section>
  );
}
