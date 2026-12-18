import { describe, expect, it } from "vitest";

import { serverEnvSchema } from "@/lib/validators/env";

describe("serverEnvSchema", () => {
  it("accepts a Postgres connection string", () => {
    const DATABASE_URL = "postgresql://user:pass@localhost:6543/postgres";
    expect(serverEnvSchema.parse({ DATABASE_URL })).toEqual({ DATABASE_URL });
  });

  it("rejects a missing DATABASE_URL", () => {
    expect(serverEnvSchema.safeParse({}).success).toBe(false);
  });

  it("rejects a non-Postgres URL", () => {
    const result = serverEnvSchema.safeParse({
      DATABASE_URL: "https://example.supabase.co",
    });
    expect(result.success).toBe(false);
  });
});
