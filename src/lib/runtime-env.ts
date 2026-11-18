/** Cloudflare Workers bind secrets on the request env, not always on process.env. */
const WORKER_SECRETS = ["DIRECTUS_TOKEN"] as const;

export function hydrateWorkerEnv(env: unknown) {
  if (!env || typeof env !== "object") return;
  const source = env as Record<string, unknown>;
  const binding = ((globalThis as { __env__?: Record<string, unknown> }).__env__ ??= {});
  for (const name of WORKER_SECRETS) {
    const value = source[name];
    if (typeof value === "string" && value.trim()) {
      const secret = value.trim();
      binding[name] = secret;
      process.env[name] = secret;
    }
  }
}

export function runtimeEnv(name: string): string | undefined {
  try {
    const fromProcess = process.env[name]?.trim();
    if (fromProcess) return fromProcess;
  } catch {
    /* Cloudflare may throw if process is accessed too early */
  }
  try {
    const fromBinding = (
      globalThis as { __env__?: Record<string, unknown> }
    ).__env__?.[name];
    if (typeof fromBinding === "string" && fromBinding.trim()) {
      return fromBinding.trim();
    }
  } catch {
    /* ignore */
  }
  return undefined;
}
