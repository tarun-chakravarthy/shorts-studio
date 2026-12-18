import { expect, test } from "@playwright/test";
import { seedProjects } from "../lib/repo/seed";
import { stageReady, STAGES, stageIndex, storyboardSchema } from "../lib/storyboard";

test.describe("Seed data", () => {
  test.skip(({ isMobile }) => isMobile, "Data checks run once");

  for (const p of seedProjects) {
    test(`${p.id} has a valid storyboard`, () => {
      expect(storyboardSchema.safeParse(p.storyboard).success).toBe(true);
    });

    test(`${p.id} has every stage before its current one filled`, () => {
      if (p.status === "posted") return; // posted before the storyboard existed
      for (const s of STAGES.slice(0, stageIndex(p.stage))) expect(stageReady(s.id, p.storyboard), s.id).toBe(true);
    });
  }

  test("ids are unique", () => {
    expect(new Set(seedProjects.map((p) => p.id)).size).toBe(seedProjects.length);
  });
});
