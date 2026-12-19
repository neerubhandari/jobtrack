const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export const GUARDED_VARIABLES = [
  "DATABASE_URL",
  "DIRECT_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
] as const;

function isLocal(value: string) {
  try {
    const url = new URL(value);
    // Postgres lets these query parameters override the host in the URL.
    if (url.searchParams.has("host") || url.searchParams.has("hostaddr")) {
      return false;
    }
    return LOCAL_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

/** Stops e2e tests from running against anything but this machine. */
export function assertLocalEnv(env: Record<string, string | undefined>) {
  for (const name of GUARDED_VARIABLES) {
    if (!isLocal(env[name] ?? "")) {
      // The value is left out because it can contain a password.
      throw new Error(`E2E tests only run locally: ${name} is not localhost.`);
    }
  }
}
