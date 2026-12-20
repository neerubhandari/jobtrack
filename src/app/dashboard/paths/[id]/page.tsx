import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { removePath } from "@/app/dashboard/paths/actions";
import { AddSkillForm } from "@/app/dashboard/paths/add-skill-form";
import { PathSkillRow } from "@/app/dashboard/paths/path-skill-row";
import { PathSummary } from "@/app/dashboard/paths/path-summary";
import { DeleteButton } from "@/components/delete-button";
import { getPath } from "@/lib/paths";
import { toPathView } from "@/lib/path-view";
import { listSkills } from "@/lib/skills";

export const metadata: Metadata = { title: "Career path · JobTrack" };

type Props = PageProps<"/dashboard/paths/[id]">;

export default function PathPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <Roadmap params={params} />
      </Suspense>
    </main>
  );
}

async function Roadmap({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const record = await getPath(id);
  if (!record) notFound();
  const path = toPathView(record);
  const stages = Object.fromEntries(
    path.stages.map((stage, index) => [stage.id, `${index + 1}. ${stage.name}`]),
  );
  const inPath = new Set(
    path.stages.flatMap((stage) => stage.skills.map((skill) => skill.id)),
  );
  const others = Object.fromEntries(
    (await listSkills())
      .filter((skill) => !inPath.has(skill.id))
      .map((skill) => [skill.id, skill.name]),
  );

  return (
    <>
      <div className="flex flex-col gap-3">
        <Link
          href="/dashboard/paths"
          className="text-sm text-muted-foreground hover:underline"
        >
          ← Career Paths
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">{path.name}</h1>
          <DeleteButton
            action={removePath.bind(null, path.id)}
            title="Delete this path? Your skills stay."
            label={`${path.name} roadmap`}
          />
        </div>
        <PathSummary path={path} />
      </div>

      {path.stages.map((stage, index) => (
        <section
          key={stage.id}
          aria-labelledby={`stage-${stage.id}`}
          className="flex flex-col gap-2"
        >
          <h2 id={`stage-${stage.id}`} className="text-lg font-semibold">
            {index + 1}. {stage.name}
          </h2>
          {stage.skills.length === 0 ? (
            <p className="text-sm text-muted-foreground">No skills yet.</p>
          ) : (
            <ul aria-label={stage.name} className="flex flex-col gap-2">
              {stage.skills.map((skill) => (
                <PathSkillRow
                  key={skill.id}
                  pathId={path.id}
                  stageId={stage.id}
                  stages={stages}
                  skill={skill}
                />
              ))}
            </ul>
          )}
        </section>
      ))}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Add a skill to this path</h2>
        <AddSkillForm pathId={path.id} skills={others} stages={stages} />
      </section>
    </>
  );
}
