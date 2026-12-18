import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { syncUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const codeSchema = z.string().min(1);

export async function GET(request: NextRequest) {
  const code = codeSchema.safeParse(request.nextUrl.searchParams.get("code"));

  if (code.success) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(
      code.data,
    );
    if (!error && data.user.email) {
      await syncUser({ id: data.user.id, email: data.user.email });
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.redirect(new URL("/auth/error", request.url));
}
