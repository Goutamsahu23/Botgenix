import type { Metadata } from "next";
import { WidgetChat } from "@/modules/widget";

type WidgetPageProps = {
  params: Promise<{ botId: string }>;
  searchParams: Promise<{ origin?: string; embed?: string }>;
};

export const metadata: Metadata = {
  title: "Chat | Botgenix",
  robots: { index: false, follow: false },
};

export default async function WidgetPage({
  params,
  searchParams,
}: WidgetPageProps) {
  const { botId } = await params;
  const query = await searchParams;

  return (
    <main className="min-h-dvh bg-transparent">
      <WidgetChat
        botId={botId}
        parentOrigin={query.origin}
        embedded={query.embed === "1" || Boolean(query.origin)}
      />
    </main>
  );
}
