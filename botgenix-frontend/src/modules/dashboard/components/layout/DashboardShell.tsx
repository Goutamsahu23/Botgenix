"use client";

import { BrandLoader } from "@/components/BrandLoader";
import Image from "next/image";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { useOrg } from "@/components/providers/OrgProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SelectedBotProvider } from "../../hooks/useSelectedBot";
import { DashboardSidebar } from "./DashboardSidebar";
import { sidebarContent } from "../../constants/sidebarContent";
import "./workspace.css";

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
  const pathname = usePathname();
  const { user, loading: authLoading, logout } = useAuth();
  const { memberships, loading: orgLoading, ready: orgReady } = useOrg();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const activeSection = sidebarContent.nav.find(({ href }) =>
    pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`))
  );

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
        <BrandLoader label="Loading your workspace…" size="large" />
      </div>
    );
  }

  return (
    <div className="workspace-shell flex min-h-dvh">
      <div className="sticky top-0 hidden h-dvh lg:block">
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
        <header className="workspace-topbar flex min-h-16 shrink-0 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              className="flex size-10 items-center justify-center rounded-lg border border-neutral-200 text-xl lg:hidden"
              aria-label="Open navigation"
              onClick={() => setDrawerOpen(true)}
            >
              ☰
            </button>
            <span className="flex items-center gap-2">
              <Image src="/botgenix-mark.png" alt="" width={17} height={26} />
              <Image src="/botgenix-wordmark.png" alt="Botgenix" width={96} height={22} />
            </span>
          </div>
          <nav className="hidden items-center gap-2 text-sm lg:flex" aria-label="Breadcrumb">
            <Link href="/dashboard" className="text-neutral-500 hover:text-neutral-900">Workspace</Link>
            <span aria-hidden="true" className="text-neutral-400">/</span>
            <span className="font-semibold text-neutral-900">{activeSection?.label ?? "Dashboard"}</span>
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <span aria-hidden="true" className="workspace-avatar hidden sm:grid">
              {(user?.name || user?.email || "U").trim().slice(0, 1).toUpperCase()}
            </span>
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
        <main className="workspace-content flex flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}
