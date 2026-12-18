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
    expect(projects[0]).toMatchObject({ id: "parcel-scam-te", stage: "story", status: "review" });
  });

  test("Ask Claude prompt carries what's been decided", async ({ request }) => {
    const res = await request.get("/api/projects/parcel-scam-te/prompt");
    const text = await res.text();
    expect(text).toContain('Fill the "Story" stage');
    expect(text).toContain("Angles: The text you'll get");
    expect(text).toContain("Claude Code edits with ffmpeg");
  });

  test("Writes validate input, then refuse without a database", async ({ request }) => {
    expect((await request.post("/api/projects", { data: { title: "x" } })).status()).toBe(400);
    expect((await request.post("/api/projects", { data: { title: "Sydney rent explained" } })).status()).toBe(503);
    expect((await request.patch("/api/projects/parcel-scam-te", { data: { storyboard: { story: { lengthSec: 9999 } } } })).status()).toBe(400);
    expect((await request.post("/api/projects/parcel-scam-te", { data: { action: "nope" } })).status()).toBe(400);
    expect((await request.post("/api/projects/nye-sydney-te", { data: { action: "pick-angle", angleId: "missing" } })).status()).toBe(409);
    expect((await request.post("/api/projects/nye-sydney-te", { data: { action: "approve" } })).status()).toBe(409); // no angle picked yet
    expect((await request.post("/api/projects/parcel-scam-te", { data: { action: "approve" } })).status()).toBe(503);
  });

  test("DELETE: 404 for a missing project, refused without a database", async ({ request }) => {
    expect((await request.delete("/api/projects/missing")).status()).toBe(404);
    expect((await request.delete("/api/projects/aus-shock-te")).status()).toBe(503);
  });

  test("Unknown project is a 404", async ({ request }) => {
    expect((await request.get("/api/projects/missing")).status()).toBe(404);
  });
});
