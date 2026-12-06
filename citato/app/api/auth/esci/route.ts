import { endSession } from "@/lib/session";

export async function POST(req: Request) {
  const absoluteUrl = (p: string) => new URL(p, req.url).toString();
  await endSession();
  return Response.redirect(absoluteUrl("/"), 303);
}
