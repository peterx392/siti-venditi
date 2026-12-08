import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app/AppShell";
import { planOf, requireSubscriber, usage } from "@/lib/account";
import { appConfig } from "@/lib/app-config";
import "@fontsource-variable/instrument-sans/wght.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/fragment-mono/400.css";
import "../bs-app.css";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { session, account } = await requireSubscriber();
  const plan = planOf(account);
  const used = await usage(account.id, appConfig.meter);
  return (
    <AppShell
      email={session.email}
      planName={plan?.name ?? "—"}
      meter={{ label: appConfig.limitLabels[appConfig.meter], used, limit: plan?.limits[appConfig.meter] ?? 0 }}
    >
      {children}
    </AppShell>
  );
}
