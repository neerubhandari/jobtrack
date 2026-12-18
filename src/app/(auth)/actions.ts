"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { syncUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, signupSchema } from "@/lib/validators/auth";

export type AuthState = {
  error?: string;
  message?: string;
  email?: string;
};

function parseForm<T extends z.ZodType>(schema: T, formData: FormData) {
  return schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
}

function formEmail(formData: FormData) {
  return String(formData.get("email") ?? "");
}

export async function login(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = formEmail(formData);
  const parsed = parseForm(loginSchema, formData);
  if (!parsed.success) return { error: parsed.error.issues[0].message, email };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.message, email };

  await syncUser({ id: data.user.id, email: data.user.email! });
  redirect("/dashboard");
}

export async function signup(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = formEmail(formData);
  const parsed = parseForm(signupSchema, formData);
  if (!parsed.success) return { error: parsed.error.issues[0].message, email };

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: { emailRedirectTo: `${origin}/auth/confirm` },
  });
  if (error) return { error: error.message, email };

  // A session here means email confirmation is turned off in Supabase.
  if (data.session && data.user?.email) {
    await syncUser({ id: data.user.id, email: data.user.email });
    redirect("/dashboard");
  }

  return {
    message:
      "Check your email for a confirmation link. Open it in this browser.",
  };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
