"use client";

import { AuthProvider } from "./AuthProvider";
import { OrgProvider } from "./OrgProvider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <OrgProvider>{children}</OrgProvider>
    </AuthProvider>
  );
}
