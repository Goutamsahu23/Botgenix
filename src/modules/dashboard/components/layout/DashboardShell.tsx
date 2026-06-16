import { Header } from "@/components/layout/Header";
import { DashboardSidebar } from "./DashboardSidebar";

type DashboardShellProps = {
  children: React.ReactNode;
};

export function DashboardShell({ children }: DashboardShellProps) {
  return (
    <div className="flex min-h-dvh bg-neutral-50">
      <DashboardSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header inset />
        <main className="flex flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}
