import type { Config, Context } from "@netlify/functions";
import {
  gifts, links, progress, photos, Gift, Person, LIMITS,
  randomId, sha256, json, fail, str, readJSON, cleanPeople, newLink, authGift, getProgress, handle, HttpError, ID_RE,
  cleanEmail, sendEmail,
} from "../lib/common.mts";
import { linksEmail } from "../lib/emails.mts";

/* Creator API
   POST   /api/gifts                 create a set -> { id, key, people:[{rid,name}] }
   GET    /api/gifts/:id             (x-edit-key) the set + each person's progress
   PUT    /api/gifts/:id             (x-edit-key) save changes
   DELETE /api/gifts/:id             (x-edit-key) delete everything
   POST   /api/gifts/:id/photos      (x-edit-key, image body) -> { photo }
   POST   /api/gifts/:id/email       (x-edit-key) email the maker their links again -> { emailed }
   The maker's email is required: their links go there, and so do thank-you notes.
*/
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const publicGift = (g: Gift) => ({ id: g.id, from: g.from, email: g.email ?? "", createdAt: g.createdAt, updatedAt: g.updatedAt, people: g.people });
const origin = (req: Request) => new URL(req.url).origin;
function emailFrom(body: any, required: boolean): string {
  const raw = str(body?.email, 120);
  if (!raw && !required) return "";
  const email = cleanEmail(raw);
  if (!raw) throw new HttpError(400, "no_email", "Add your email so we can send you your links.");
  if (!email) throw new HttpError(400, "bad_email", "That email doesn't look right. Check it and try again.");
  return email;
}
const mailLinks = (req: Request, g: Gift, key: string) => {
  const m = linksEmail(g, key, origin(req));
  return sendEmail(g.email ?? "", m.subject, m.html, "links");
};
const peopleOut = (g: Gift) => g.people.map((p) => ({ rid: p.rid, name: p.name }));

async function create(req: Request) {
  const body = await readJSON(req);
  const from = str(body?.from, LIMITS.from);
  if (!from) throw new HttpError(400, "no_from", "Add who the tickets are from.");
  const email = emailFrom(body, true);
  const id = randomId(12);
  const key = randomId(24);
  const clean = cleanPeople(body, id);
  const people: Person[] = [];
  for (const p of clean) people.push({ ...p, rid: await newLink(id), tickets: p.tickets.map((t) => ({ ...t, photo: null })) });
  const now = Date.now();
  const g: Gift = { v: 1, id, keyHash: await sha256(key), key, email, from, createdAt: now, updatedAt: now, people };
  await gifts().setJSON(id, g, { onlyIfNew: true });
  const emailed = await mailLinks(req, g, key);
  return json({ id, key, people: peopleOut(g), email, emailed }, 201);
}

async function read(req: Request, id: string) {
  const g = await authGift(req, id);
  const entries = await Promise.all(g.people.map(async (p) => [p.rid, await getProgress(p.rid)] as const));
  return json({ gift: publicGift(g), progress: Object.fromEntries(entries) });
}

async function update(req: Request, id: string) {
  const old = await authGift(req, id);
  const body = await readJSON(req);
  const from = str(body?.from, LIMITS.from);
  if (!from) throw new HttpError(400, "no_from", "Add who the tickets are from.");
  const email = emailFrom(body, !!old.email) || old.email || "";
  const clean = cleanPeople(body, id, old);
  const people: Person[] = [];
  const used = new Set<string>();
  for (const p of clean) {
    const rid = p.rid && !used.has(p.rid) ? p.rid : await newLink(id);
    used.add(rid);
    people.push({ ...p, rid });
  }
  const key = req.headers.get("x-edit-key") ?? "";
  const g: Gift = { ...old, from, email, key: old.key || key, people, updatedAt: Date.now() };
  await gifts().setJSON(id, g);
  // a new address gets the links straight away
  const emailed = email && email !== old.email ? await mailLinks(req, g, key) : false;

  // clean up people and photos that were removed
  const gone = old.people.filter((p) => !used.has(p.rid)).map((p) => p.rid);
  const keep = new Set(people.flatMap((p) => p.tickets.map((t) => t.photo).filter(Boolean)));
  const { blobs } = await photos().list({ prefix: `${id}/` });
  await Promise.all([
    ...gone.flatMap((rid) => [links().delete(rid), progress().delete(rid)]),
    ...blobs.filter((b) => !keep.has(b.key)).map((b) => photos().delete(b.key)),
  ]);
  return json({ ok: true, people: peopleOut(g), email, emailed });
}

async function resend(req: Request, id: string) {
  const g = await authGift(req, id);
  if (!g.email) throw new HttpError(400, "no_email", "Add your email first: tap Edit tickets.");
  const emailed = await mailLinks(req, g, req.headers.get("x-edit-key") ?? "");
  if (!emailed) throw new HttpError(503, "email_failed", "We couldn't send the email right now. Try again in a minute.");
  return json({ ok: true, emailed, email: g.email });
}

async function remove(req: Request, id: string) {
  const g = await authGift(req, id);
  const { blobs } = await photos().list({ prefix: `${id}/` });
  await Promise.all([
    ...g.people.flatMap((p) => [links().delete(p.rid), progress().delete(p.rid)]),
    ...blobs.map((b) => photos().delete(b.key)),
  ]);
  await gifts().delete(id);
  return json({ ok: true });
}

/* what the file really is, from its first bytes (never trust the label alone) */
function sniff(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (String.fromCharCode(...b.subarray(0, 4)) === "RIFF" && String.fromCharCode(...b.subarray(8, 12)) === "WEBP") return "image/webp";
  return null;
}

/* photos come as base64 inside JSON: { data } (sturdier than raw binary bodies) */
async function addPhoto(req: Request, id: string) {
  await authGift(req, id);
  const body = await readJSON(req, Math.ceil(LIMITS.photoBytes * 1.4));
  const data = typeof body?.data === "string" ? body.data.replace(/^data:[^,]*,/, "") : "";
  let bytes: Uint8Array;
  try {
    bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  } catch {
    throw new HttpError(400, "bad_photo", "That photo didn't come through. Try another one.");
  }
  if (!bytes.length) throw new HttpError(400, "empty", "That photo was empty.");
  if (bytes.length > LIMITS.photoBytes) throw new HttpError(413, "too_big", "That photo is too big.");
  const type = sniff(bytes);
  if (!type || !IMAGE_TYPES.includes(type)) throw new HttpError(415, "bad_type", "Photos need to be JPG, PNG or WebP.");
  const { blobs } = await photos().list({ prefix: `${id}/` });
  if (blobs.length >= LIMITS.people * LIMITS.tickets) throw new HttpError(400, "too_many_photos", "That's the most photos one set can have.");
  const key = `${id}/${randomId(12)}`;
  await photos().set(key, bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, { metadata: { type } });
  return json({ photo: key }, 201);
}

export default handle(async (req: Request, context: Context) => {
  const id = context.params?.id;
  const path = new URL(req.url).pathname;
  const isPhoto = path.endsWith("/photos");
  const isEmail = path.endsWith("/email");
  if (!id) return req.method === "POST" ? create(req) : fail(405, "method");
  if (!ID_RE.test(id)) return fail(404, "not_found", "These tickets don't exist anymore.");
  if (isPhoto) return req.method === "POST" ? addPhoto(req, id) : fail(405, "method");
  if (isEmail) return req.method === "POST" ? resend(req, id) : fail(405, "method");
  if (req.method === "GET") return read(req, id);
  if (req.method === "PUT") return update(req, id);
  if (req.method === "DELETE") return remove(req, id);
  return fail(405, "method");
});

export const config: Config = { path: ["/api/gifts", "/api/gifts/:id", "/api/gifts/:id/photos", "/api/gifts/:id/email"] };
