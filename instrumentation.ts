/** Runs once when the server starts. Database setup lives in a Node-only file so the edge build skips it. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./instrumentation-node");
  }
}
