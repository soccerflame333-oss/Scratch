import type { Config, Context } from "@netlify/functions";
import { photos, ID_RE } from "../lib/common.mts";

/* GET /api/photo/:gid/:pid  serves a ticket photo (keys are random and never change, so cache forever) */
export default async (req: Request, context: Context) => {
  const { gid = "", pid = "" } = context.params ?? {};
  if (!ID_RE.test(gid) || !/^[A-Za-z0-9]{12}$/.test(pid)) return new Response("Not found", { status: 404 });
  const entry = await photos().getWithMetadata(`${gid}/${pid}`, { type: "stream" });
  if (!entry) return new Response("Not found", { status: 404 });
  const type = String((entry.metadata as any)?.type ?? "image/jpeg");
  return new Response(entry.data, {
    headers: {
      "content-type": ["image/jpeg", "image/png", "image/webp"].includes(type) ? type : "application/octet-stream",
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
};

export const config: Config = { path: "/api/photo/:gid/:pid", method: "GET" };
