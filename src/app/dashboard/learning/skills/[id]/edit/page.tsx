import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { SkillForm } from "@/app/dashboard/learning/skills/skill-form";
import { getSkill } from "@/lib/skills";

export const metadata: Metadata = { title: "Edit skill · JobTrack" };

type Props = PageProps<"/dashboard/learning/skills/[id]/edit">;

export default function EditSkillPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Edit skill</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <EditForm params={params} />
      </Suspense>
    </main>
  );
}

async function EditForm({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const skill = await getSkill(id);
  if (!skill) notFound();

  return (
    <SkillForm
      // A fresh form for each record.
      key={skill.id}
      id={skill.id}
      initialValues={{
        name: skill.name,
        category: skill.category,
        status: skill.status,
        level: skill.level,
        confidence: skill.confidence?.toString() ?? "",
        description: skill.description ?? "",
        notes: skill.notes ?? "",
        lastStudiedAt: skill.lastStudiedAt?.toISOString().slice(0, 10) ?? "",
      }}
    />
  );
}
