import type { Metadata } from "next";

import { SkillForm } from "@/app/dashboard/learning/skills/skill-form";

export const metadata: Metadata = { title: "Add skill · JobTrack" };

export default function NewSkillPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Add skill</h1>
      <SkillForm id={null} />
    </main>
  );
}
