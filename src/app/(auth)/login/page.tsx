import type { Metadata } from "next";

import { AuthForm } from "@/app/(auth)/auth-form";

export const metadata: Metadata = { title: "Log in · JobTrack" };

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
