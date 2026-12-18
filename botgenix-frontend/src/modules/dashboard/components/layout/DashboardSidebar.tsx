"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlusIcon } from "@/lib/icons";
import { useOrg } from "@/components/providers/OrgProvider";
import { useSelectedBot } from "../../hooks/useSelectedBot";
import { sidebarContent } from "../../constants/sidebarContent";
import { sidebarIcons } from "../iconMaps";

type DashboardSidebarProps = {
  onNavigate?: () => void;
  onCreateBot?: () => void;
};

export function DashboardSidebar({
  onNavigate,
  onCreateBot,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const { memberships, currentOrgId } = useOrg();
  const { bots, selectedBotId, setSelectedBotId, loading } = useSelectedBot();
  const organization = memberships.find(
    (membership) => membership.organizationId === currentOrgId,
  )?.organization;

  return (
    <aside className="workspace-rail flex h-dvh w-64 max-w-[85vw] shrink-0 flex-col overflow-y-auto px-4 py-5">
      <Link href="/dashboard" onClick={onNavigate} className="workspace-brand mb-6 flex items-center gap-2.5">
        <Image src="/botgenix-mark.png" alt="" width={22} height={33} />
        <Image src="/botgenix-wordmark.png" alt="Botgenix" width={112} height={26} />
      </Link>
      <div className="workspace-context">
          <p className="mb-1 text-xs font-medium text-slate-400">Workspace</p>
          <p className="truncate font-headline text-sm font-semibold text-white">
            {organization?.name ?? sidebarContent.workspace.name}
          </p>
      </div>

      <label className="mt-5 block px-1 text-xs font-medium text-slate-400">
        Active bot
        <select
          className="workspace-bot-select mt-2 w-full"
          value={selectedBotId ?? ""}
          disabled={loading || bots.length === 0}
          onChange={(event) => setSelectedBotId(event.target.value || null)}
        >
          {bots.length === 0 ? (
            <option value="">No bots yet</option>
          ) : (
            bots.map((bot) => (
              <option key={bot.id} value={bot.id}>
                {bot.name}
              </option>
            ))
          )}
        </select>
      </label>

      <nav className="mt-6 flex flex-1 flex-col gap-1" aria-label="Dashboard">
        {sidebarContent.nav.map(({ id, label, href, icon }) => {
          const Icon = sidebarIcons[icon];
          const isActive =
            pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));

          return (
            <Link
              key={id}
              href={href}
              aria-current={isActive ? "page" : undefined}
              onClick={onNavigate}
              className="workspace-nav-link"
            >
              <Icon />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-4 pt-6">
        <button
          type="button"
          onClick={onCreateBot}
          className="btn btn-primary flex w-full items-center justify-center gap-2 py-2.5"
        >
          <PlusIcon />
          {sidebarContent.newChatbot.label}
        </button>

        <div className="space-y-1 border-t border-white/10 pt-4">
          {sidebarContent.footerNav.map(({ label, href, icon }) => {
            const Icon = sidebarIcons[icon];
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                className="workspace-nav-link"
              >
                <Icon />
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
