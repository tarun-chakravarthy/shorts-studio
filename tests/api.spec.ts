import { expect, test } from "@playwright/test";

test.describe("API", () => {
  test.skip(({ isMobile }) => isMobile, "API tests run once");

  test("GET /api/health reports what's connected", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(res.ok()).toBeTruthy();
    expect(await res.json()).toEqual({ ok: true, database: false, youtube: false, instagram: false });
  });

  test("GET /api/insights returns the analysis", async ({ request }) => {
    const body = await (await request.get("/api/insights")).json();
    expect(body.kpis).toHaveLength(4);
    expect(body.mix[0]).toMatchObject({ type: "News", engagedPct: 47 });
    expect(body.sources.youtube).toBe("snapshot");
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
