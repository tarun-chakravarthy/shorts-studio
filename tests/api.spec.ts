import { expect, test } from "@playwright/test";

test.describe("API", () => {
  test.skip(({ isMobile }) => isMobile, "API tests run once");

  test("GET /api/health reports what's connected", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(res.ok()).toBeTruthy();
    expect(await res.json()).toEqual({ ok: true, database: false, youtube: false, instagram: false });
  });

  test("GET /api/insights returns both platforms", async ({ request }) => {
    const body = await (await request.get("/api/insights")).json();
    expect(Object.keys(body).sort()).toEqual(["instagram", "youtube"]);
  });

  test("GET /api/insights/youtube groups channels with provenance", async ({ request }) => {
    const yt = await (await request.get("/api/insights/youtube")).json();
    expect(yt.kpis).toHaveLength(4);
    expect(yt.mix[0]).toMatchObject({ type: "News", engagedPct: 47 });
    expect(yt.accounts.map((a: { status: string }) => a.status)).toEqual(["connected", "pending"]);
    expect(yt.provenance[0]).toMatchObject({ source: "snapshot", via: "vidIQ", asOf: "2026-12-18T02:49:00Z" });
  });

  test("GET /api/insights/instagram returns Reels and findings", async ({ request }) => {
    const ig = await (await request.get("/api/insights/instagram")).json();
    expect(ig.reels[0].views).toBe(10468);
    expect(ig.findings.length).toBeGreaterThan(0);
    expect(ig.provenance[0].via).toBe("vidIQ");
  });

  test("GET /api/projects lists projects by priority", async ({ request }) => {
    const { projects } = await (await request.get("/api/projects")).json();
    expect(projects[0].id).toBe("parcel-scam-te");
  });

  test("PATCH validates input, then refuses without a database", async ({ request }) => {
    expect((await request.patch("/api/projects/parcel-scam-te", { data: { step: "nope" } })).status()).toBe(400);
    expect((await request.patch("/api/projects/parcel-scam-te", { data: { step: "story" } })).status()).toBe(503);
  });

  test("Unknown project is a 404", async ({ request }) => {
    expect((await request.get("/api/projects/missing")).status()).toBe(404);
  });
});
