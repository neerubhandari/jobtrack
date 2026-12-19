import { describe, expect, it } from "vitest";

import { assertLocalEnv, GUARDED_VARIABLES } from "../e2e/local-guard";

const local = {
  DATABASE_URL: "postgresql://postgres:postgres@127.0.0.1:54322/postgres",
  DIRECT_URL: "postgresql://postgres:postgres@localhost:54322/postgres",
  NEXT_PUBLIC_SUPABASE_URL: "http://[::1]:54321",
};

describe("assertLocalEnv", () => {
  it("accepts local URLs", () => {
    expect(() => assertLocalEnv(local)).not.toThrow();
  });

  it.each(GUARDED_VARIABLES)("rejects a remote or missing %s", (name) => {
    for (const value of [
      "postgresql://user:pass@db.example.com:5432/postgres",
      "https://localhost.example.com",
      "postgresql://localhost/postgres?host=db.example.com",
      "not a url",
      undefined,
    ]) {
      expect(() => assertLocalEnv({ ...local, [name]: value })).toThrow(name);
    }
  });
});
