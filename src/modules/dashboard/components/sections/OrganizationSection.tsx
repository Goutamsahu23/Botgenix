import { BuildingIcon } from "@/lib/icons";
import { settingsContent } from "../../constants/settingsContent";

export function OrganizationSection() {
  const { organization } = settingsContent;

  return (
    <section className="rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm lg:p-6">
      <div className="mb-5 flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-neutral-100 text-neutral-500">
          <BuildingIcon className="size-4" />
        </div>
        <span className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
          {organization.label}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="company-name"
            className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase"
          >
            {organization.companyName.label}
          </label>
          <input
            id="company-name"
            type="text"
            className="input mt-2"
            defaultValue={organization.companyName.value}
          />
        </div>
        <div>
          <label
            htmlFor="workspace-domain"
            className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase"
          >
            {organization.workspaceDomain.label}
          </label>
          <div className="mt-2 flex">
            <input
              id="workspace-domain"
              type="text"
              className="input rounded-r-none border-r-0"
              defaultValue={organization.workspaceDomain.value}
            />
            <span className="flex items-center rounded-r-xl border border-l-0 border-neutral-200 bg-neutral-50 px-3 text-body-sm text-neutral-400">
              {organization.workspaceDomain.suffix}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
