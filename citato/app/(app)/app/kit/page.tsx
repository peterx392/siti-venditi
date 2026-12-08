import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { Checklist, Drafts, NapTool, ProfileTexts, ReviewTools, SiteTool } from "@/components/app/Kit";
import { requireSubscriber } from "@/lib/account";
import { get, select } from "@/lib/db";
import {
  AREAS,
  directoriesFor,
  isHospitality,
  itemsFor,
  kitOf,
  napWithDefaults,
  PROFILE_FIELDS,
  progress,
  type Area,
  type KitItem,
} from "@/lib/kit";
import type { Profile, Run } from "@/lib/monitor";

export const metadata = { title: "Kit visibilità" };

export default async function KitPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const { account } = await requireSubscriber("/app/kit");
  const { area: raw } = await searchParams;
  const area = (AREAS.some((a) => a.id === raw) ? raw : "dati") as Area;
  const profile = await get<Profile>("ct_profiles", { account_id: account.id });

  if (!profile) {
    return (
      <>
        <PageHead title="Kit visibilità" intro="Il lavoro di un consulente SEO locale e social, in compiti chiari." />
        <div className="app-empty">
          <h2 className="h3">Prima dicci chi sei</h2>
          <p>Nome, settore, città e sito: servono per preparare dati, testi e controlli su misura.</p>
          <Link href="/app/profilo" className="btn btn-primary">
            Completa il profilo
          </Link>
        </div>
      </>
    );
  }

  const kit = kitOf(account.settings);
  const nap = napWithDefaults(kit.nap, profile);
  const prog = progress(profile.kind, profile.sector, kit.done);
  const meta = AREAS.find((a) => a.id === area)!;
  const pct = prog.total ? Math.round((prog.done / prog.total) * 100) : 0;

  // Fonti citate dalle AI nell'ultimo controllo: dove conviene essere presenti, oltre alle directory standard.
  const [last] = area === "fonti" ? await select<Run>("ct_runs", { account_id: account.id, status: "fatto" }, { order: ["created_at", "desc"], limit: 1 }) : [];
  const own = (profile.website ?? "").replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
  const cited: KitItem[] = (last?.sources ?? [])
    .filter((s) => !own || !s.domain.endsWith(own))
    .slice(0, 10)
    .map((s) => ({
      id: `src:${s.domain}`,
      area: "fonti",
      group: "Citate dalle AI nel tuo ultimo controllo",
      title: s.domain,
      why: `Gli assistenti l'hanno usata ${s.count} ${s.count === 1 ? "volta" : "volte"} per rispondere alle domande dei tuoi clienti.`,
      how: "Cerca la tua attività sul sito: se non ci sei, chiedi di essere inserito o crea la scheda; se ci sei, controlla che nome, indirizzo, telefono e descrizione siano uguali al blocco in Dati dell'attività.",
      link: { href: `https://${s.domain}`, label: "Apri il sito" },
    }));
  const directories: KitItem[] = directoriesFor(profile.kind, profile.sector).map((d) => ({
    id: d.id,
    area: "fonti",
    group: "Schede e directory da avere",
    title: d.name,
    why: d.why,
    how: "Crea o rivendica la scheda e usa gli stessi dati del blocco in Dati dell'attività.",
    link: { href: d.url, label: `Apri ${d.name}` },
  }));
  const fields = PROFILE_FIELDS.filter((f) => !f.kinds || f.kinds.includes(profile.kind));

  return (
    <>
      <PageHead
        title="Kit visibilità"
        intro="Quello che un consulente SEO locale e social farebbe per te, in compiti chiari: perché conta, come si fa, e i testi già scritti."
      />
      <section className="kit-progress" aria-label="Avanzamento">
        <div>
          <p className="ct-kicker">Fatto finora</p>
          <p className="kit-progress-n">
            <span className="tabular">{prog.done}</span>
            <span className="muted"> di {prog.total}</span>
          </p>
          <div className="meter-bar">
            <span style={{ width: `${pct}%` }} />
          </div>
        </div>
        {prog.next.length > 0 && (
          <div>
            <p className="ct-kicker">Prossimi passi con più effetto</p>
            <ol className="kit-next">
              {prog.next.map((i) => (
                <li key={i.id}>
                  <Link href={`/app/kit?area=${i.area}`}>{i.title}</Link>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      <nav className="tabs kit-tabs" aria-label="Aree del kit">
        {AREAS.map((a) => (
          <Link key={a.id} href={`/app/kit?area=${a.id}`} className={`tab ${a.id === area ? "is-active" : ""}`} aria-current={a.id === area ? "page" : undefined}>
            {a.label}{" "}
            <span className="muted tabular">
              {prog.byArea[a.id].done}/{prog.byArea[a.id].total}
            </span>
          </Link>
        ))}
      </nav>
      <p className="kit-intro">{meta.intro}</p>

      <div className="stack">
        {area === "dati" && (
          <>
            <NapTool initial={nap} profile={profile} />
            <Checklist items={itemsFor(profile.kind, "dati")} done={kit.done} />
          </>
        )}
        {area === "google" && (
          <>
            <Checklist items={itemsFor(profile.kind, "google")} done={kit.done} />
            {fields.some((f) => f.id === "google") && (
              <ProfileTexts fields={fields.filter((f) => f.id === "google")} initial={kit.texts?.profili?.data ?? null} at={kit.texts?.profili?.at ?? null} />
            )}
          </>
        )}
        {area === "recensioni" && (
          <>
            <ReviewTools nap={nap} profile={profile} hospitality={profile.kind === "locale" && isHospitality(profile)} />
            <Checklist items={itemsFor(profile.kind, "recensioni")} done={kit.done} />
          </>
        )}
        {area === "social" && (
          <>
            <ProfileTexts fields={fields.filter((f) => f.id !== "google")} initial={kit.texts?.profili?.data ?? null} at={kit.texts?.profili?.at ?? null} />
            <Checklist items={itemsFor(profile.kind, "social")} done={kit.done} />
            <Drafts type="video" initial={kit.texts?.video?.data ?? null} at={kit.texts?.video?.at ?? null} />
          </>
        )}
        {area === "sito" && (
          <>
            <SiteTool initial={kit.site ?? null} website={profile.website} />
            <Checklist items={itemsFor(profile.kind, "sito")} done={kit.done} />
            <Drafts type="faq" initial={kit.texts?.faq?.data ?? null} at={kit.texts?.faq?.at ?? null} />
            <p className="field-hint">
              Il codice dei dati strutturati è in <Link href="/app/kit?area=dati">Dati dell&apos;attività</Link>.
            </p>
          </>
        )}
        {area === "fonti" && <Checklist items={[...cited, ...directories]} done={kit.done} />}
      </div>
    </>
  );
}
