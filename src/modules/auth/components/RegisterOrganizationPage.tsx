import { OrganizationSetupForm } from "./OrganizationSetupForm";
import { OrganizationSetupHero } from "./OrganizationSetupHero";
import { StableViewportProvider } from "./StableViewportProvider";

export function RegisterOrganizationPage() {
  return (
    <StableViewportProvider>
      <div className="flex min-h-dvh items-center justify-center bg-neutral-50 px-5 py-4 sm:px-8 lg:px-6 lg:py-4">
        <div className="org-viewport-height flex w-full max-w-5xl flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-4">
          <OrganizationSetupForm />
          <OrganizationSetupHero />
        </div>
      </div>
    </StableViewportProvider>
  );
}
