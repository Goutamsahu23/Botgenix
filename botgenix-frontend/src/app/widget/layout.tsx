import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Widget",
};

export default function WidgetLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-dvh bg-transparent text-neutral-900 antialiased">
      {children}
    </div>
  );
}
