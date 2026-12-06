import { PageHead } from "@/components/app/AppShell";
import { ProfileForm } from "@/components/app/ProfileForm";
import { requireSubscriber } from "@/lib/account";
import { get } from "@/lib/db";
import type { Profile } from "@/lib/monitor";

export const metadata = { title: "La tua attività" };

export default async function ProfiloPage() {
  const { account } = await requireSubscriber("/app/profilo");
  const p = await get<Profile>("ct_profiles", { account_id: account.id });
  return (
    <>
      <PageHead title="La tua attività" intro="Servono a capire quando le AI parlano di te e a scrivere domande realistiche." />
      <ProfileForm
        initial={{
          business: p?.business ?? account.company ?? "",
          kind: p?.kind ?? "locale",
          city: p?.city ?? "",
          sector: p?.sector ?? "",
          website: p?.website ?? "",
          description: p?.description ?? "",
          competitors: (p?.competitors ?? []).join(", "),
        }}
        isNew={!p}
      />
    </>
  );
}
