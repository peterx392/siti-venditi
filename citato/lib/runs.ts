import type { Account } from "./account";
import { get, insert, select, update } from "./db";
import { activeEngines, finish, pending, step, type Action, type Profile, type Question, type Run } from "./monitor";

/** Crea un controllo con le domande attive e gli assistenti configurati. */
export async function createRun(account: Account, trigger: Run["trigger"]): Promise<{ run: Run } | { error: string }> {
  const profile = await get<Profile>("ct_profiles", { account_id: account.id });
  if (!profile) return { error: "Prima completa il profilo della tua attività." };
  const questions = (await select<Question>("ct_questions", { account_id: account.id, active: true })).map((q) => q.text);
  if (!questions.length) return { error: "Aggiungi almeno una domanda da monitorare." };
  const engines = activeEngines();
  if (!engines.length) return { error: "Il controllo non è disponibile in questo momento: gli assistenti AI non sono ancora collegati al servizio. Le tue domande restano salvate e non viene conteggiato nessun controllo." };
  const [run] = await insert<Run>("ct_runs", {
    account_id: account.id,
    trigger,
    status: "in_corso",
    questions,
    engines,
    results: [],
    sources: [],
    competitors: [],
    breakdown: [],
  });
  return { run };
}

/**
 * Porta avanti un controllo: se ci sono domande da fare ne fa un gruppo (o più, se il tempo lo consente),
 * altrimenti chiude il controllo con analisi, punteggio e azioni. Ogni chiamata resta sotto il tempo massimo della funzione.
 */
export async function advance(accountId: string, runId: string, budgetMs = 50_000): Promise<Run | null> {
  const started = Date.now();
  let run = await get<Run>("ct_runs", { id: runId, account_id: accountId });
  const profile = await get<Profile>("ct_profiles", { account_id: accountId });
  if (!run || !profile || run.status !== "in_corso") return run;

  if (pending(run).length) {
    do {
      const fresh = await step(run, profile, 4);
      [run] = await update<Run>("ct_runs", { id: run.id, account_id: accountId }, { results: [...run.results, ...fresh] });
    } while (pending(run).length && Date.now() - started < budgetMs - 45_000);
    return run;
  }

  const { patch, actions } = await finish(run, profile);
  [run] = await update<Run>("ct_runs", { id: run.id, account_id: accountId }, patch as Record<string, unknown>);
  const existing = await select<Action>("ct_actions", { account_id: accountId });
  const titles = new Set(existing.filter((a) => !a.done).map((a) => a.title.toLowerCase()));
  const fresh = actions.filter((a) => a.titolo && !titles.has(a.titolo.toLowerCase()));
  if (fresh.length) {
    await insert(
      "ct_actions",
      fresh.map((a) => ({ account_id: accountId, run_id: run!.id, title: a.titolo.slice(0, 200), detail: `${a.perche}\n\n${a.come}`.slice(0, 2000), impact: a.impatto, done: false })),
    );
  }
  const next = new Date();
  next.setUTCMonth(next.getUTCMonth() + 1);
  await update("ct_profiles", { account_id: accountId }, { next_run_at: next.toISOString() });
  return run;
}
