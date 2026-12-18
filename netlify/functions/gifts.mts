import type { Config, Context } from "@netlify/functions";
import {
  gifts, links, progress, photos, Gift, Person, LIMITS,
  randomId, sha256, json, fail, str, readJSON, cleanPeople, newLink, authGift, getProgress, handle, HttpError, ID_RE,
} from "../lib/common.mts";

/* Creator API
   POST   /api/gifts                 create a set -> { id, key, people:[{rid,name}] }
   GET    /api/gifts/:id             (x-edit-key) the set + each person's progress
   PUT    /api/gifts/:id             (x-edit-key) save changes
   DELETE /api/gifts/:id             (x-edit-key) delete everything
   POST   /api/gifts/:id/photos      (x-edit-key, image body) -> { photo }
*/
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const publicGift = (g: Gift) => ({ id: g.id, from: g.from, createdAt: g.createdAt, updatedAt: g.updatedAt, people: g.people });
const peopleOut = (g: Gift) => g.people.map((p) => ({ rid: p.rid, name: p.name }));

async function create(req: Request) {
  const body = await readJSON(req);
  const from = str(body?.from, LIMITS.from);
  if (!from) throw new HttpError(400, "no_from", "Add who the tickets are from.");
  const id = randomId(12);
  const key = randomId(24);
  const clean = cleanPeople(body, id);
  const people: Person[] = [];
  for (const p of clean) people.push({ ...p, rid: await newLink(id), tickets: p.tickets.map((t) => ({ ...t, photo: null })) });
  const now = Date.now();
  const g: Gift = { v: 1, id, keyHash: await sha256(key), from, createdAt: now, updatedAt: now, people };
  await gifts().setJSON(id, g, { onlyIfNew: true });
  return json({ id, key, people: peopleOut(g) }, 201);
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
  const clean = cleanPeople(body, id, old);
  const people: Person[] = [];
  const used = new Set<string>();
  for (const p of clean) {
    const rid = p.rid && !used.has(p.rid) ? p.rid : await newLink(id);
    used.add(rid);
    people.push({ ...p, rid });
  }
  const g: Gift = { ...old, from, people, updatedAt: Date.now() };
  await gifts().setJSON(id, g);

  // clean up people and photos that were removed
  const gone = old.people.filter((p) => !used.has(p.rid)).map((p) => p.rid);
  const keep = new Set(people.flatMap((p) => p.tickets.map((t) => t.photo).filter(Boolean)));
  const { blobs } = await photos().list({ prefix: `${id}/` });
  await Promise.all([
    ...gone.flatMap((rid) => [links().delete(rid), progress().delete(rid)]),
    ...blobs.filter((b) => !keep.has(b.key)).map((b) => photos().delete(b.key)),
  ]);
  return json({ ok: true, people: peopleOut(g) });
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
  const isPhoto = new URL(req.url).pathname.endsWith("/photos");
  if (!id) return req.method === "POST" ? create(req) : fail(405, "method");
  if (!ID_RE.test(id)) return fail(404, "not_found", "These tickets don't exist anymore.");
  if (isPhoto) return req.method === "POST" ? addPhoto(req, id) : fail(405, "method");
  if (req.method === "GET") return read(req, id);
  if (req.method === "PUT") return update(req, id);
  if (req.method === "DELETE") return remove(req, id);
  return fail(405, "method");
});

export const config: Config = { path: ["/api/gifts", "/api/gifts/:id", "/api/gifts/:id/photos"] };
