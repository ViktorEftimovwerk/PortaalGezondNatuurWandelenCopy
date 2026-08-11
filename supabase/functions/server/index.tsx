import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
import * as kv from "./kv_store.tsx";

async function sendEmail(subject: string, html: string) {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "GNW Vrijportaal <onboarding@resend.dev>",
      to: ["GNW.Vrijportaal@outlook.com"],
      subject,
      html,
    }),
  });
}

const app = new Hono();

app.use('*', logger(console.log));
app.use("/*", cors({
  origin: "*",
  allowHeaders: ["Content-Type", "Authorization"],
  allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  exposeHeaders: ["Content-Length"],
  maxAge: 600,
}));

app.get("/make-server-841d36b4/health", (c) => c.json({ status: "ok" }));

// ── Auth helpers ───────────────────────────────────────────────────────────────

async function getUserEmail(c: any): Promise<string | null> {
  const auth = c.req.header("Authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  const token = auth.slice(7);
  const sb = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
  const { data } = await sb.auth.getUser(token);
  return data?.user?.email ?? null;
}

async function isCoordinator(email: string): Promise<boolean> {
  const coords: string[] = (await kv.get("gnw:coordinators")) ?? [];
  const admins: string[] = (await kv.get("gnw:admins")) ?? [];
  return coords.includes(email) || admins.includes(email);
}

async function isAdmin(email: string): Promise<boolean> {
  const admins: string[] = (await kv.get("gnw:admins")) ?? [];
  return admins.includes(email);
}

// ── Role management ────────────────────────────────────────────────────────────

// Get my role
app.get("/make-server-841d36b4/me/role", async (c) => {
  const email = await getUserEmail(c);
  if (!email) return c.json({ role: "none" });
  const admins: string[] = (await kv.get("gnw:admins")) ?? [];
  const coords: string[] = (await kv.get("gnw:coordinators")) ?? [];
  if (admins.includes(email)) return c.json({ role: "admin" });
  if (coords.includes(email)) return c.json({ role: "coordinator" });
  return c.json({ role: "none" });
});

// List all coordinators (admin only)
app.get("/make-server-841d36b4/users", async (c) => {
  const email = await getUserEmail(c);
  if (!email || !(await isAdmin(email))) return c.json({ error: "Geen toegang" }, 403);
  const coords: string[] = (await kv.get("gnw:coordinators")) ?? [];
  const admins: string[] = (await kv.get("gnw:admins")) ?? [];
  return c.json({ coordinators: coords, admins });
});

// Grant coordinator access (admin only)
app.post("/make-server-841d36b4/users/grant", async (c) => {
  const email = await getUserEmail(c);
  if (!email || !(await isAdmin(email))) return c.json({ error: "Geen toegang" }, 403);
  const { targetEmail } = await c.req.json();
  if (!targetEmail) return c.json({ error: "E-mailadres vereist" }, 400);
  const coords: string[] = (await kv.get("gnw:coordinators")) ?? [];
  if (!coords.includes(targetEmail)) {
    await kv.set("gnw:coordinators", [...coords, targetEmail]);
  }
  return c.json({ success: true, message: `${targetEmail} heeft nu toegang.` });
});

// Revoke coordinator access (admin only)
app.post("/make-server-841d36b4/users/revoke", async (c) => {
  const email = await getUserEmail(c);
  if (!email || !(await isAdmin(email))) return c.json({ error: "Geen toegang" }, 403);
  const { targetEmail } = await c.req.json();
  const coords: string[] = (await kv.get("gnw:coordinators")) ?? [];
  await kv.set("gnw:coordinators", coords.filter(e => e !== targetEmail));
  return c.json({ success: true });
});

// Make someone admin (admin only)
app.post("/make-server-841d36b4/users/make-admin", async (c) => {
  const email = await getUserEmail(c);
  if (!email || !(await isAdmin(email))) return c.json({ error: "Geen toegang" }, 403);
  const { targetEmail } = await c.req.json();
  const admins: string[] = (await kv.get("gnw:admins")) ?? [];
  if (!admins.includes(targetEmail)) {
    await kv.set("gnw:admins", [...admins, targetEmail]);
  }
  return c.json({ success: true });
});

// Bootstrap: request admin role — sends approval email
app.post("/make-server-841d36b4/users/claim-admin", async (c) => {
  const email = await getUserEmail(c);
  if (!email) return c.json({ error: "Niet ingelogd" }, 401);

  const admins: string[] = (await kv.get("gnw:admins")) ?? [];
  if (admins.includes(email)) return c.json({ error: "Je bent al beheerder." }, 409);

  const fullName = email.split("@")[0];

  // Check for existing pending request
  const pending: any[] = (await kv.get("gnw:admin-requests")) ?? [];
  if (pending.find((r: any) => r.email === email && r.status === "pending")) {
    return c.json({ pending: true, message: "Je hebt al een openstaand verzoek. Wacht op goedkeuring van GNW." });
  }

  const token = crypto.randomUUID();
  await kv.set("gnw:admin-requests", [...pending, {
    token, email, name: fullName,
    requestedAt: new Date().toISOString(),
    status: "pending",
  }]);

  const fnBase = `${Deno.env.get("SUPABASE_URL")}/functions/v1/make-server-841d36b4`;
  const approveUrl = `${fnBase}/users/claim-admin/approve?token=${token}`;
  const denyUrl    = `${fnBase}/users/claim-admin/deny?token=${token}`;

  try {
    await sendEmail(
      `Beheerverzoek van ${fullName}`,
      `<div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px">
        <div style="background:#234B55;border-radius:12px;padding:24px;margin-bottom:24px">
          <h1 style="color:#D6E066;margin:0;font-size:20px">GNW Vrijportaal</h1>
          <p style="color:white;margin:8px 0 0;font-size:14px">Nieuw beheerderverzoek</p>
        </div>
        <p style="color:#374151;font-size:15px"><strong>${fullName}</strong> wil beheerder worden op het GNW Vrijportaal.</p>
        <table style="width:100%;background:#f9fafb;border-radius:8px;padding:16px;margin:16px 0;border-collapse:collapse">
          <tr><td style="padding:4px 8px;color:#6b7280;font-size:13px">Naam</td><td style="padding:4px 8px;color:#111827;font-size:13px;font-weight:600">${fullName}</td></tr>
          <tr><td style="padding:4px 8px;color:#6b7280;font-size:13px">E-mail</td><td style="padding:4px 8px;color:#111827;font-size:13px;font-weight:600">${email}</td></tr>
          <tr><td style="padding:4px 8px;color:#6b7280;font-size:13px">Datum</td><td style="padding:4px 8px;color:#111827;font-size:13px">${new Date().toLocaleDateString("nl-NL",{day:"numeric",month:"long",year:"numeric"})}</td></tr>
        </table>
        <p style="color:#6b7280;font-size:13px">Klik op een knop om te beslissen:</p>
        <div style="margin-top:12px">
          <a href="${approveUrl}" style="display:inline-block;background:#234B55;color:white;text-decoration:none;padding:12px 28px;border-radius:8px;font-weight:600;font-size:14px;margin-right:12px">✓ Goedkeuren</a>
          <a href="${denyUrl}" style="display:inline-block;background:#f3f4f6;color:#374151;text-decoration:none;padding:12px 28px;border-radius:8px;font-weight:600;font-size:14px">✗ Weigeren</a>
        </div>
        <p style="color:#9ca3af;font-size:12px;margin-top:32px">GNW Vrijportaal · automatisch bericht</p>
      </div>`
    );
  } catch (err) {
    console.error("E-mail versturen mislukt:", err);
  }

  return c.json({ pending: true, message: "Verzoek verstuurd! GNW.Vrijportaal@outlook.com ontvangt nu een e-mail ter goedkeuring." });
});

// Approve admin request (via email link)
app.get("/make-server-841d36b4/users/claim-admin/approve", async (c) => {
  const token = c.req.query("token");
  if (!token) return c.html("<p>Ongeldig verzoek.</p>", 400);

  const pending: any[] = (await kv.get("gnw:admin-requests")) ?? [];
  const req = pending.find((r: any) => r.token === token && r.status === "pending");
  if (!req) return c.html(`<!DOCTYPE html><html><body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f9fafb"><div style="text-align:center;padding:32px"><h2 style="color:#6b7280">Verzoek niet gevonden of al verwerkt.</h2></div></body></html>`);

  const admins: string[] = (await kv.get("gnw:admins")) ?? [];
  if (!admins.includes(req.email)) {
    await kv.set("gnw:admins", [...admins, req.email]);
  }
  await kv.set("gnw:admin-requests", pending.map((r: any) => r.token === token ? { ...r, status: "approved" } : r));

  return c.html(`<!DOCTYPE html><html><head><title>Goedgekeurd</title></head><body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f0fdf4"><div style="text-align:center;padding:40px;background:white;border-radius:16px;box-shadow:0 4px 24px rgba(0,0,0,.08);max-width:480px"><div style="width:64px;height:64px;background:#D6E066;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 20px;font-size:28px">✓</div><h2 style="color:#234B55;margin:0 0 8px">Goedgekeurd!</h2><p style="color:#6b7280">${req.name} (${req.email}) is nu beheerder op het GNW Vrijportaal.</p></div></body></html>`);
});

// Deny admin request (via email link)
app.get("/make-server-841d36b4/users/claim-admin/deny", async (c) => {
  const token = c.req.query("token");
  if (!token) return c.html("<p>Ongeldig verzoek.</p>", 400);

  const pending: any[] = (await kv.get("gnw:admin-requests")) ?? [];
  const req = pending.find((r: any) => r.token === token && r.status === "pending");
  if (!req) return c.html(`<!DOCTYPE html><html><body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f9fafb"><div style="text-align:center;padding:32px"><h2 style="color:#6b7280">Verzoek niet gevonden of al verwerkt.</h2></div></body></html>`);

  await kv.set("gnw:admin-requests", pending.map((r: any) => r.token === token ? { ...r, status: "denied" } : r));

  return c.html(`<!DOCTYPE html><html><head><title>Geweigerd</title></head><body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#fef2f2"><div style="text-align:center;padding:40px;background:white;border-radius:16px;box-shadow:0 4px 24px rgba(0,0,0,.08);max-width:480px"><div style="width:64px;height:64px;background:#fee2e2;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 20px;font-size:28px">✗</div><h2 style="color:#991b1b;margin:0 0 8px">Verzoek geweigerd</h2><p style="color:#6b7280">Het beheerverzoek van ${req.name} is geweigerd.</p></div></body></html>`);
});

// ── Announcements ──────────────────────────────────────────────────────────────

type Announcement = { id: string; title: string; body: string; date: string; urgent: boolean };

const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  { id: "default-1", title: "Nieuwe communicatietoolkit beschikbaar", body: "De toolkit per provincie is bijgewerkt voor 2026. Download hem via de Toolkits-sectie.", date: "18 juni 2026", urgent: true },
  { id: "default-2", title: "Community Zoom – 3 juli", body: "De volgende Community Zoom is op donderdag 3 juli om 19:30 uur. Schrijf je tijdig in.", date: "10 juni 2026", urgent: false },
  { id: "default-3", title: "Tweejaarlijkse drukwerkronde", body: "Geef vóór 1 augustus je bestellingen door voor de drukwerkronde. Formulier staat in de Toolkits.", date: "5 juni 2026", urgent: false },
];

app.get("/make-server-841d36b4/announcements", async (c) => {
  const items = (await kv.get("gnw:announcements")) ?? DEFAULT_ANNOUNCEMENTS;
  return c.json({ announcements: items });
});

app.post("/make-server-841d36b4/announcements", async (c) => {
  const email = await getUserEmail(c);
  if (!email || !(await isCoordinator(email))) return c.json({ error: "Geen toegang" }, 403);
  const { title, body, urgent } = await c.req.json();
  if (!title || !body) return c.json({ error: "Titel en bericht zijn verplicht" }, 400);
  const existing: Announcement[] = (await kv.get("gnw:announcements")) ?? DEFAULT_ANNOUNCEMENTS;
  const newItem: Announcement = { id: crypto.randomUUID(), title, body, urgent: urgent ?? false, date: new Date().toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" }) };
  await kv.set("gnw:announcements", [newItem, ...existing]);
  return c.json({ announcement: newItem });
});

app.delete("/make-server-841d36b4/announcements/:id", async (c) => {
  const email = await getUserEmail(c);
  if (!email || !(await isCoordinator(email))) return c.json({ error: "Geen toegang" }, 403);
  const id = c.req.param("id");
  const existing: Announcement[] = (await kv.get("gnw:announcements")) ?? [];
  await kv.set("gnw:announcements", existing.filter(a => a.id !== id));
  return c.json({ success: true });
});

// ── Activities ─────────────────────────────────────────────────────────────────

type Activity = { id: string; title: string; date: string; time: string; location: string; type: string; description: string; createdBy: string };

const DEFAULT_ACTIVITIES: Activity[] = [
  { id: "act-1", title: "Community Zoom", date: "2026-07-03", time: "19:30 uur", location: "Online", type: "zoom", description: "De maandelijkse Community Zoom voor alle vrijwilligers.", createdBy: "systeem" },
  { id: "act-2", title: "Speciale zomerwandeling – Veluwe", date: "2026-07-12", time: "09:00 – 13:00 uur", location: "Arnhem / Veluwe", type: "walk", description: "Een speciale lange zomerwandeling door de Veluwe.", createdBy: "systeem" },
  { id: "act-3", title: "Gratis cursus: Wandelen met ouderen", date: "2026-07-19", time: "10:00 – 16:00 uur", location: "Nader bekend", type: "course", description: "Praktische cursus over begeleiding van ouderen.", createdBy: "systeem" },
];

app.get("/make-server-841d36b4/activities", async (c) => {
  const items = (await kv.get("gnw:activities")) ?? DEFAULT_ACTIVITIES;
  return c.json({ activities: items });
});

app.post("/make-server-841d36b4/activities", async (c) => {
  const email = await getUserEmail(c);
  if (!email || !(await isCoordinator(email))) return c.json({ error: "Geen toegang" }, 403);
  const { title, date, time, location, type, description } = await c.req.json();
  if (!title || !date) return c.json({ error: "Titel en datum zijn verplicht" }, 400);
  const existing: Activity[] = (await kv.get("gnw:activities")) ?? DEFAULT_ACTIVITIES;
  const newItem: Activity = { id: crypto.randomUUID(), title, date, time: time ?? "", location: location ?? "", type: type ?? "overig", description: description ?? "", createdBy: email };
  const sorted = [...existing, newItem].sort((a, b) => a.date.localeCompare(b.date));
  await kv.set("gnw:activities", sorted);
  return c.json({ activity: newItem });
});

app.delete("/make-server-841d36b4/activities/:id", async (c) => {
  const email = await getUserEmail(c);
  if (!email || !(await isCoordinator(email))) return c.json({ error: "Geen toegang" }, 403);
  const id = c.req.param("id");
  const existing: Activity[] = (await kv.get("gnw:activities")) ?? [];
  await kv.set("gnw:activities", existing.filter(a => a.id !== id));
  return c.json({ success: true });
});

// ── File uploads ───────────────────────────────────────────────────────────────

app.post("/make-server-841d36b4/files/upload", async (c) => {
  const email = await getUserEmail(c);
  if (!email || !(await isCoordinator(email))) return c.json({ error: "Geen toegang" }, 403);
  const sb = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));

  // Ensure bucket exists
  await sb.storage.createBucket("gnw-files", { public: true }).catch(() => {});

  const formData = await c.req.formData();
  const file = formData.get("file") as File;
  if (!file) return c.json({ error: "Geen bestand ontvangen" }, 400);

  const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const { error } = await sb.storage.from("gnw-files").upload(fileName, file, { contentType: file.type, upsert: false });
  if (error) return c.json({ error: error.message }, 500);

  const { data: urlData } = sb.storage.from("gnw-files").getPublicUrl(fileName);

  // Save metadata
  const meta = (await kv.get("gnw:files")) ?? [];
  await kv.set("gnw:files", [...meta, { id: crypto.randomUUID(), name: file.name, fileName, url: urlData.publicUrl, uploadedBy: email, uploadedAt: new Date().toISOString(), size: file.size }]);

  return c.json({ url: urlData.publicUrl, name: file.name });
});

app.get("/make-server-841d36b4/files", async (c) => {
  const files = (await kv.get("gnw:files")) ?? [];
  return c.json({ files });
});

app.delete("/make-server-841d36b4/files/:id", async (c) => {
  const email = await getUserEmail(c);
  if (!email || !(await isCoordinator(email))) return c.json({ error: "Geen toegang" }, 403);
  const id = c.req.param("id");
  const files: any[] = (await kv.get("gnw:files")) ?? [];
  const file = files.find(f => f.id === id);
  if (file) {
    const sb = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
    await sb.storage.from("gnw-files").remove([file.fileName]);
    await kv.set("gnw:files", files.filter(f => f.id !== id));
  }
  return c.json({ success: true });
});

// ── Newsletter ─────────────────────────────────────────────────────────────────

app.post("/make-server-841d36b4/newsletter/subscribe", async (c) => {
  const { email } = await c.req.json();
  if (!email || !email.includes("@")) return c.json({ error: "Ongeldig e-mailadres" }, 400);
  const existing: string[] = (await kv.get("newsletter:subscribers")) ?? [];
  if (existing.includes(email)) return c.json({ message: "Je bent al ingeschreven!" });
  await kv.set("newsletter:subscribers", [...existing, email]);
  return c.json({ message: "Je bent succesvol ingeschreven voor de nieuwsbrief!" });
});

app.get("/make-server-841d36b4/newsletter/count", async (c) => {
  const subs: string[] = (await kv.get("newsletter:subscribers")) ?? [];
  return c.json({ count: subs.length });
});

// ── Walk changes ───────────────────────────────────────────────────────────────

app.post("/make-server-841d36b4/walk-changes", async (c) => {
  const { locatie, gemeente, naam, email, wijziging } = await c.req.json();
  if (!locatie || !wijziging || !naam) return c.json({ error: "Vul alle verplichte velden in" }, 400);
  const existing: any[] = (await kv.get("gnw:walk-changes")) ?? [];
  const newReq = { id: crypto.randomUUID(), locatie, gemeente: gemeente ?? "", naam, email: email ?? "", wijziging, datum: new Date().toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" }), status: "nieuw" };
  await kv.set("gnw:walk-changes", [newReq, ...existing]);
  return c.json({ message: "Je wijziging is ontvangen!" });
});

app.get("/make-server-841d36b4/walk-changes", async (c) => {
  const email = await getUserEmail(c);
  if (!email || !(await isCoordinator(email))) return c.json({ error: "Geen toegang" }, 403);
  const changes = (await kv.get("gnw:walk-changes")) ?? [];
  return c.json({ changes });
});

Deno.serve(app.fetch);
