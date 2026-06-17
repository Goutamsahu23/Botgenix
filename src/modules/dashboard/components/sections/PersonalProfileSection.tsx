import { settingsContent } from "../../constants/settingsContent";

export function PersonalProfileSection() {
  const { personalProfile } = settingsContent;

  return (
    <section className="rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm lg:p-6">
      <div className="mb-5 flex items-center gap-2">
        <span className="text-label-sm font-semibold tracking-wider text-primary-500 uppercase">
          {personalProfile.label}
        </span>
      </div>

      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <div
          className="flex size-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-neutral-200 to-neutral-300 font-headline text-title-lg font-bold text-neutral-600"
          aria-label="Profile photo"
          role="img"
        >
          {personalProfile.avatarInitials}
        </div>

        <div className="grid flex-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="full-name"
              className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase"
            >
              {personalProfile.fullName.label}
            </label>
            <input
              id="full-name"
              type="text"
              className="input mt-2"
              defaultValue={personalProfile.fullName.value}
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase"
            >
              {personalProfile.email.label}
            </label>
            <input
              id="email"
              type="email"
              className="input mt-2"
              defaultValue={personalProfile.email.value}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
