import { expect, test } from "@playwright/test";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";

const req = (path: string, init: { method?: string; auth?: string } = {}) =>
  new NextRequest(`http://localhost${path}`, { method: init.method ?? "GET", headers: init.auth ? { authorization: init.auth } : {} });
const basic = (pw: string) => `Basic ${btoa(`anyone:${pw}`)}`;
const passes = (r: Response) => r.headers.get("x-middleware-next") === "1";

function withEnv(env: Record<string, string>, fn: () => void) {
  const saved = { ...process.env };
  Object.assign(process.env, { APP_PASSWORD: "", API_KEY: "", DATABASE_URL: "" }, env);
  try { fn(); } finally { process.env = saved; }
}

test.describe("Access control", () => {
  test.skip(({ isMobile }) => isMobile, "Logic tests run once");

  test("open when nothing is set and there's no database", () => {
    withEnv({}, () => {
      expect(passes(middleware(req("/")))).toBe(true);
      expect(passes(middleware(req("/api/projects", { method: "POST" })))).toBe(true);
    });
  });

  test("with a database but no password, writes are refused", () => {
    withEnv({ DATABASE_URL: "postgres://x" }, () => {
      expect(passes(middleware(req("/api/projects")))).toBe(true);
      expect(middleware(req("/api/projects", { method: "POST" })).status).toBe(403);
    });
  });

  test("a password protects pages and the API", () => {
    withEnv({ APP_PASSWORD: "s3cret" }, () => {
      expect(middleware(req("/")).status).toBe(401);
      expect(middleware(req("/", { auth: basic("wrong") })).status).toBe(401);
      expect(passes(middleware(req("/", { auth: basic("s3cret") })))).toBe(true);
      expect(middleware(req("/api/projects")).status).toBe(401);
      expect(passes(middleware(req("/api/health")))).toBe(true);
    });
  });

  test("an API key lets Claude write, but never opens pages", () => {
    withEnv({ APP_PASSWORD: "s3cret", API_KEY: "key-123" }, () => {
      expect(passes(middleware(req("/api/projects/x", { method: "PATCH", auth: "Bearer key-123" })))).toBe(true);
      expect(middleware(req("/api/projects/x", { method: "PATCH", auth: "Bearer nope" })).status).toBe(401);
      expect(middleware(req("/", { auth: "Bearer key-123" })).status).toBe(401);
    });
  });
});
