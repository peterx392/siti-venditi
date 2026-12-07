import { PageHead } from "@/components/app/AppShell";
import { NewOrder } from "@/components/app/NewOrder";
import { requireSubscriber } from "@/lib/account";
import { count, select } from "@/lib/db";
import { sampleEmail } from "@/lib/catalog";
import type { Customer } from "@/lib/orders";

export const metadata = { title: "Nuovo ordine" };

export default async function Nuovo({ searchParams }: { searchParams: Promise<{ esempio?: string }> }) {
  const { account } = await requireSubscriber("/app/nuovo");
  const { esempio } = await searchParams;
  const [customers, catalogSize] = await Promise.all([
    select<Customer>("io_customers", { account_id: account.id }, { order: ["name", "asc"] }),
    count("io_catalog", { account_id: account.id }),
  ]);
  return (
    <>
      <PageHead title="Nuovo ordine" intro="Incolla l'email o carica il PDF o la foto. In pochi secondi hai la bozza da controllare." />
      <NewOrder
        customers={customers.map((c) => ({ id: c.id, name: c.name }))} hasCatalog={catalogSize > 0}
        initialText={esempio ? sampleEmail : ""}
      />
    </>
  );
}
