import type { Gift, Person } from "./common.mts";

/* The emails the site sends. Everything a person typed is escaped. */
const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const nl = (s: string) => esc(s).replace(/\n/g, "<br>");

const button = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#f3c552;color:#2b1f00;text-decoration:none;font-weight:bold;font-size:16px;padding:13px 24px;border-radius:999px">${esc(label)}</a>`;

function wrap(inner: string, footer: string) {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#0c3326">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0c3326;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;background:#ffffff;border-radius:16px;font-family:Arial,Helvetica,sans-serif;color:#1c1a17">
<tr><td style="background:#c41230;border-radius:16px 16px 0 0;padding:16px 22px;color:#ffffff;font-size:20px;font-weight:bold">&#127873; ScratchGift</td></tr>
<tr><td style="padding:22px;font-size:16px;line-height:1.55">${inner}</td></tr>
</table>
<p style="max-width:540px;margin:14px auto 0;color:#9fc2b0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5">${footer}</p>
</td></tr></table></body></html>`;
}

const privateUrl = (origin: string, g: Gift, key: string) => `${origin}/#g=${g.id}.${key}`;
const cardUrl = (origin: string, p: Person) => `${origin}/s/${p.rid}`;

/* sent when someone makes a set (and again if they ask for their links) */
export function linksEmail(g: Gift, key: string, origin: string) {
  const rows = g.people
    .map(
      (p) => `<tr><td style="padding:10px 0;border-bottom:1px solid #eee6d8">
<div style="font-weight:bold;font-size:17px">${esc(p.name)} <span style="font-weight:normal;color:#6d675d;font-size:14px">&middot; ${p.tickets.length} ticket${p.tickets.length === 1 ? "" : "s"}</span></div>
<a href="${esc(cardUrl(origin, p))}" style="color:#1d6b4a;font-size:15px;word-break:break-all">${esc(cardUrl(origin, p))}</a></td></tr>`,
    )
    .join("");
  const inner = `<p style="margin:0 0 12px;font-size:20px;font-weight:bold">Your scratch-off tickets are ready, ${esc(g.from)}!</p>
<p style="margin:0 0 6px">Send each person <b>only their own link</b>. Copy it into a text or a message. They tap it and scratch their tickets right on their phone.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 20px">${rows}</table>
<p style="margin:0 0 12px"><b>Your private page</b> shows who has scratched, shows their thank-you notes, and lets you edit tickets:</p>
<p style="margin:0 0 18px">${button(privateUrl(origin, g, key), "Open my private page")}</p>
<p style="margin:0;color:#6d675d;font-size:14px">Keep this email. Anyone with your private page link can edit your tickets, so don't forward it. When someone sends you a thank-you note, it comes to this email address.</p>`;
  return {
    subject: "Your scratch-off tickets are ready to send",
    html: wrap(inner, "You're getting this because someone made scratch-off tickets on ScratchGift with this email address. If that wasn't you, you can ignore it."),
  };
}

/* sent when a relative writes a thank-you note */
export function thanksEmail(g: Gift, p: Person, text: string, done: number, origin: string) {
  const inner = `<p style="margin:0 0 12px;font-size:20px;font-weight:bold">${esc(p.name)} sent you a thank-you note</p>
<p style="margin:0 0 14px;color:#6d675d">${esc(p.name)} has scratched ${done} of ${p.tickets.length} ticket${p.tickets.length === 1 ? "" : "s"}.</p>
<div style="margin:0 0 20px;padding:16px 18px;background:#fff8e6;border-radius:12px;font-size:18px;line-height:1.5">${nl(text)}<div style="margin-top:8px;font-size:14px;color:#8a6d1c;font-weight:bold">&mdash; ${esc(p.name)}</div></div>
${g.key ? `<p style="margin:0">${button(privateUrl(origin, g, g.key), "See everyone's progress")}</p>` : ""}`;
  return {
    subject: `${p.name} sent you a thank-you note`,
    html: wrap(inner, `You made scratch-off tickets for ${esc(p.name)} on ScratchGift, and their thank-you notes come to this address.`),
  };
}
