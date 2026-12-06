import { apiSubscriber } from "@/lib/account";
import { pending } from "@/lib/monitor";
import { advance } from "@/lib/runs";

export const maxDuration = 60;

/** Porta avanti il controllo di un passo. Il browser chiama di nuovo finché lo stato non è "fatto". */
export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;
  const run = await advance(auth.account.id, id, 52_000);
  if (!run) return Response.json({ error: "Controllo non trovato." }, { status: 404 });
  const total = run.questions.length * run.engines.length;
  return Response.json({ status: run.status, done: total - pending(run).length, total });
}
