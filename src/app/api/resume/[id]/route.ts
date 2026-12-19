import { type NextRequest, NextResponse } from "next/server";

import { getResume } from "@/lib/applications";
import { resumeType } from "@/lib/validators/resume";

export async function GET(
  _request: NextRequest,
  { params }: RouteContext<"/api/resume/[id]">,
) {
  const resume = await getResume((await params).id);
  if (!resume) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(resume.data), {
    headers: {
      "Content-Type":
        resumeType(resume.fileName)?.mime ?? "application/octet-stream",
      // Always downloaded, never rendered as part of the site.
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(resume.fileName)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
