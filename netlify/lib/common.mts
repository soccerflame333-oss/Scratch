import { getStore } from "@netlify/blobs";

/* ---------- stores ----------
   gifts:    <giftId>              -> Gift JSON (only the creator writes it)
   links:    <rid>                 -> { gid } (one per person, the private card link)
   progress: <rid>                 -> { opened, scratched:{ticketId:ts}, thanks:[{text,at}] } (only that person's page writes it)
   photos:   <giftId>/<photoId>    -> image bytes, metadata { type }
*/
const store = (name: string) => getStore({ name, consistency: "strong" });
export const gifts = () => store("gifts");
export const links = () => store("links");
export const progress = () => store("progress");
export const photos = () => store("photos");

export const THEMES = ["pine", "santa", "reindeer", "cheetah", "vintage"];
export const TYPES = ["gift", "coupon", "shipping", "grand"];
export const LIMITS = { people: 30, tickets: 40, from: 40, name: 40, pnote: 600, title: 90, tnote: 400, photoBytes: 3_500_000 };

export type Ticket = { id: string; title: string; note: string; type: string; photo: string | null };
export type Person = { rid: string; name: string; theme: string; note: string; tickets: Ticket[] };
export type Gift = { v: 1; id: string; keyHash: string; from: string; createdAt: number; updatedAt: number; people: Person[] };
export type Progress = { opened?: number; scratched: Record<string, number>; thanks: { text: string; at: number }[] };

const ALPHA = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no look-alikes (0/O, 1/l/I)
export function randomId(n = 10): string {
  let out = "";
  while (out.length < n) {
    for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) {
      if (b < 228 && out.length < n) out += ALPHA[b % 57]; // 228 = 4*57, keeps it unbiased
    }
  }
  return out;
}
export const ID_RE = /^[A-Za-z0-9]{6,32}$/;
const TID_RE = /^[A-Za-z0-9_-]{1,24}$/;

export async function sha256(s: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}

export const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "cache-control": "no-store" } });
export const fail = (status: number, error: string, message?: string) => json({ error, message: message ?? error }, status);

/* strip control characters, trim, cap length (keeps line breaks in notes) */
export function str(v: unknown, max: number, multiline = false): string {
  let s = typeof v === "string" ? v : v == null ? "" : String(v);
  s = s.replace(multiline ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, multiline ? "" : " ");
  if (multiline) s = s.replace(/\n{3,}/g, "\n\n");
  return s.trim().slice(0, max);
}

export async function readJSON(req: Request, maxBytes = 300_000): Promise<any> {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "too_big", "That's too much text. Try fewer tickets.");
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "bad_json", "Something went wrong sending that. Try again.");
  }
}

export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

/* Validate the creator's payload into a clean list of people.
   existing: the saved gift when editing, so known rids and photos are kept. */
export type CleanPerson = Omit<Person, "rid"> & { rid?: string };
export function cleanPeople(input: any, gid: string, existing?: Gift): CleanPerson[] {
  const raw = Array.isArray(input?.people) ? input.people : [];
  if (!raw.length) throw new HttpError(400, "no_people", "Add at least one person.");
  if (raw.length > LIMITS.people) throw new HttpError(400, "too_many_people", `Up to ${LIMITS.people} people per set.`);
  const knownRids = new Set((existing?.people ?? []).map((p) => p.rid));
  const photoRe = new RegExp(`^${gid}/[A-Za-z0-9]{12}$`);
  return raw.map((p: any, i: number) => {
    const name = str(p?.name, LIMITS.name);
    if (!name) throw new HttpError(400, "no_name", `Person ${i + 1} needs a name.`);
    const rawT = Array.isArray(p?.tickets) ? p.tickets : [];
    const seen = new Set<string>();
    const tickets: Ticket[] = rawT
      .map((t: any) => {
        let id = typeof t?.id === "string" && TID_RE.test(t.id) ? t.id : randomId(8);
        while (seen.has(id)) id = randomId(8);
        seen.add(id);
        const photo = typeof t?.photo === "string" && photoRe.test(t.photo) ? t.photo : null;
        return {
          id,
          title: str(t?.title, LIMITS.title),
          note: str(t?.note, LIMITS.tnote, true),
          type: TYPES.includes(t?.type) ? t.type : "gift",
          photo,
        };
      })
      .filter((t: Ticket) => t.title);
    if (!tickets.length) throw new HttpError(400, "no_tickets", `${name} needs at least one ticket.`);
    if (tickets.length > LIMITS.tickets) throw new HttpError(400, "too_many_tickets", `Up to ${LIMITS.tickets} tickets per person.`);
    const rid = typeof p?.rid === "string" && knownRids.has(p.rid) ? p.rid : undefined;
    return {
      rid,
      name,
      theme: THEMES.includes(p?.theme) ? p.theme : "pine",
      note: str(p?.note, LIMITS.pnote, true),
      tickets,
    };
  });
}

/* give each new person a fresh private link */
export async function newLink(gid: string): Promise<string> {
  for (let i = 0; i < 5; i++) {
    const rid = randomId(10);
    const { modified } = await links().setJSON(rid, { gid }, { onlyIfNew: true });
    if (modified) return rid;
  }
  throw new HttpError(500, "link_failed", "Couldn't make a link. Try again.");
}

export async function getGift(id: string): Promise<Gift | null> {
  if (!ID_RE.test(id)) return null;
  return (await gifts().get(id, { type: "json" })) as Gift | null;
}

/* the edit key travels in a header and is only stored hashed */
export async function authGift(req: Request, id: string): Promise<Gift> {
  const g = await getGift(id);
  if (!g) throw new HttpError(404, "not_found", "These tickets don't exist anymore.");
  const key = req.headers.get("x-edit-key") ?? "";
  if (!key || (await sha256(key)) !== g.keyHash) throw new HttpError(403, "forbidden", "That private link isn't right.");
  return g;
}

export async function getProgress(rid: string): Promise<Progress> {
  const p = (await progress().get(rid, { type: "json" })) as Progress | null;
  return { scratched: {}, thanks: [], ...(p ?? {}) };
}

export function handle(fn: (req: Request, ctx: any) => Promise<Response>) {
  return async (req: Request, ctx: any) => {
    try {
      return await fn(req, ctx);
    } catch (e: any) {
      if (e instanceof HttpError) return fail(e.status, e.code, e.message);
      console.error(e);
      return fail(500, "server_error", "Something went wrong on our end. Try again in a minute.");
    }
  };
}
