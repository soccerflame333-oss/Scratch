import type { Config, Context } from "@netlify/functions";
import { links, progress, getGift, getProgress, json, fail, str, readJSON, handle, HttpError, ID_RE, sendEmail } from "../lib/common.mts";
import { thanksEmail } from "../lib/emails.mts";

/* A person's scratch card (their private link /s/:rid)
   GET  /api/card/:rid            the tickets + what's been scratched (?preview=1 doesn't count as opened)
   POST /api/card/:rid/scratch    { id } mark a ticket scratched
   POST /api/card/:rid/thanks     { text } send the giver a note
*/
async function load(rid: string) {
  if (!ID_RE.test(rid)) throw new HttpError(404, "not_found", "This link doesn't work anymore.");
  const link = (await links().get(rid, { type: "json" })) as { gid: string } | null;
  const g = link && (await getGift(link.gid));
  const person = g?.people.find((p) => p.rid === rid);
  if (!g || !person) throw new HttpError(404, "not_found", "This link doesn't work anymore.");
  return { g, person };
}

export default handle(async (req: Request, context: Context) => {
  const rid = context.params?.rid ?? "";
  const action = new URL(req.url).pathname.split("/")[4] ?? "";
  const { g, person } = await load(rid);

  if (!action && req.method === "GET") {
    const p = await getProgress(rid);
    const preview = new URL(req.url).searchParams.has("preview");
    if (!preview && !p.opened) {
      p.opened = Date.now();
      await progress().setJSON(rid, p);
    }
    return json({
      from: g.from,
      name: person.name,
      theme: person.theme,
      note: person.note,
      tickets: person.tickets.map((t) => ({ id: t.id, title: t.title, note: t.note, type: t.type, photo: t.photo ? `/api/photo/${t.photo}` : null })),
      scratched: p.scratched,
      thanks: p.thanks.length,
      emailsNotes: !!g.email,
    });
  }

  if (req.method !== "POST") return fail(405, "method");
  const body = await readJSON(req, 5_000);

  if (action === "scratch") {
    const ids = (Array.isArray(body?.ids) ? body.ids : [body?.id]).filter((x: unknown) => typeof x === "string");
    const valid = ids.filter((id: string) => person.tickets.some((t) => t.id === id));
    if (!valid.length) return fail(400, "bad_ticket", "Unknown ticket.");
    const p = await getProgress(rid);
    const now = Date.now();
    p.opened = p.opened || now;
    for (const id of valid) p.scratched[id] = p.scratched[id] || now;
    await progress().setJSON(rid, p);
    return json({ ok: true, count: person.tickets.filter((t) => p.scratched[t.id]).length });
  }

  if (action === "thanks") {
    const text = str(body?.text, 600, true);
    if (!text) return fail(400, "empty", "Write a little something first.");
    const p = await getProgress(rid);
    if (p.thanks.length >= 20) return fail(429, "too_many", "That's a lot of notes! They've got plenty.");
    p.thanks.push({ text, at: Date.now() });
    await progress().setJSON(rid, p);
    if (g.email) {
      // the note goes straight to the maker's inbox; the relative never sees the address
      const done = person.tickets.filter((t) => p.scratched[t.id]).length;
      const m = thanksEmail(g, person, text, done, new URL(req.url).origin);
      const sending = sendEmail(g.email, m.subject, m.html, "thanks");
      if (context.waitUntil) context.waitUntil(sending);
      else await sending;
    }
    return json({ ok: true });
  }

  return fail(404, "not_found");
});

export const config: Config = { path: ["/api/card/:rid", "/api/card/:rid/scratch", "/api/card/:rid/thanks"] };
