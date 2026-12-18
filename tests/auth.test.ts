import { describe, expect, it } from "vitest";

import { isProtectedPath } from "@/lib/routes";
import { loginSchema, signupSchema } from "@/lib/validators/auth";
import { publicEnvSchema } from "@/lib/validators/env";

describe("auth form validation", () => {
  it("trims the email", () => {
    const result = loginSchema.parse({ email: " a@b.co ", password: "x" });
    expect(result.email).toBe("a@b.co");
  });

  it("rejects a bad email", () => {
    expect(loginSchema.safeParse({ email: "nope", password: "x" }).success).toBe(
      false,
    );
  });

  it("requires 8 to 72 characters at signup", () => {
    const check = (password: string) =>
      signupSchema.safeParse({ email: "a@b.co", password }).success;
    expect(check("1234567")).toBe(false);
    expect(check("12345678")).toBe(true);
    expect(check("a".repeat(73))).toBe(false);
  });
});

describe("isProtectedPath", () => {
  it("protects the dashboard and its subpages", () => {
    expect(isProtectedPath("/dashboard")).toBe(true);
    expect(isProtectedPath("/dashboard/settings")).toBe(true);
  });

  it("leaves other paths public", () => {
    expect(isProtectedPath("/")).toBe(false);
    expect(isProtectedPath("/login")).toBe(false);
    expect(isProtectedPath("/dashboards")).toBe(false);
  });
});

describe("publicEnvSchema", () => {
  it("rejects a secret key", () => {
    const result = publicEnvSchema.safeParse({
      NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_secret_123",
    });
    expect(result.success).toBe(false);
  });
});
