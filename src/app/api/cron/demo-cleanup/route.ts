import { type NextRequest, NextResponse } from "next/server";

import { deleteExpiredDemos } from "@/lib/demo-cleanup";
import { cronSecretSchema } from "@/lib/validators/env";

// Called daily by Vercel Cron, which sends CRON_SECRET as a bearer token.
export async function GET(request: NextRequest) {
  const header = request.headers.get("authorization");
  const secret = cronSecretSchema.safeParse(process.env.CRON_SECRET);
  if (!secret.success || header !== `Bearer ${secret.data}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ deleted: await deleteExpiredDemos() });
}
