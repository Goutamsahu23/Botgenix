"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { useOrg } from "@/components/providers/OrgProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SelectedBotProvider } from "../../hooks/useSelectedBot";
import { DashboardSidebar } from "./DashboardSidebar";

type DashboardShellProps = {
  children: React.ReactNode;
};

export function DashboardShell({ children }: DashboardShellProps) {
  return (
    <SelectedBotProvider>
      <DashboardShellContent>{children}</DashboardShellContent>
    </SelectedBotProvider>
  );
}

function DashboardShellContent({ children }: DashboardShellProps) {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const { memberships, loading: orgLoading, ready: orgReady } = useOrg();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (authLoading || orgLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    // Only send users to setup after a successful org list returns empty.
    if (orgReady && memberships.length === 0) {
      router.replace("/register-organization");
    }
  }, [
    authLoading,
    memberships.length,
    orgLoading,
    orgReady,
    router,
    user,
  ]);

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  if (authLoading || orgLoading || (user && !orgReady && memberships.length === 0)) {
    return (
      <div className="grid min-h-dvh place-items-center bg-neutral-50 text-neutral-500">
        Loading your workspace…
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh bg-neutral-50">
      <div className="hidden lg:block">
        <DashboardSidebar
          onCreateBot={() => router.push("/dashboard?create=1")}
        />
      </div>
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            className="absolute inset-0 bg-neutral-950/40"
            aria-label="Close navigation"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative">
            <DashboardSidebar
              onNavigate={() => setDrawerOpen(false)}
              onCreateBot={() => {
                setDrawerOpen(false);
                router.push("/dashboard?create=1");
              }}
            />
          </div>
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-neutral-200 bg-surface px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="flex size-10 items-center justify-center rounded-lg border border-neutral-200 text-xl lg:hidden"
              aria-label="Open navigation"
              onClick={() => setDrawerOpen(true)}
            >
              ☰
            </button>
            <span className="font-headline text-title-md font-bold text-neutral-900">
              Botgenix
            </span>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <span className="hidden text-body-sm text-neutral-500 sm:inline">
              {user?.name || user?.email}
            </span>
            <button
              type="button"
              className="btn btn-secondary px-4 py-2 text-body-sm"
              onClick={() => void handleLogout()}
            >
              Log out
            </button>
          </div>
        </header>
        <main className="flex flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}
