import { settingsContent } from "../../constants/settingsContent";

export function SettingsSaveBarSection() {
  const { saveBar } = settingsContent;

  return (
    <section className="flex flex-col-reverse items-stretch justify-between gap-4 rounded-xl bg-neutral-100 px-5 py-4 sm:flex-row sm:items-center">
      <p className="text-body-sm text-neutral-400">{saveBar.lastSaved}</p>
      <div className="flex items-center gap-4">
        <button
          type="button"
          className="text-body-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900"
        >
          {saveBar.discard}
        </button>
        <button type="button" className="btn btn-primary px-5 py-2.5">
          {saveBar.save}
        </button>
      </div>
    </section>
  );
}
