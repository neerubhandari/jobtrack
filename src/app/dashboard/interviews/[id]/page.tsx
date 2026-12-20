import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  detachItem,
  removeInterview,
  writeQuestion,
} from "@/app/dashboard/interviews/actions";
import { AttachForm } from "@/app/dashboard/interviews/attach-form";
import { Checklist } from "@/app/dashboard/interviews/checklist";
import { DeleteButton } from "@/components/delete-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { formatWhen, prepProgress } from "@/lib/interview-rows";
import { getInterview, listAttachOptions } from "@/lib/interviews";
import { skillProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";
import {
  INTERVIEW_OUTCOME_LABELS,
  INTERVIEW_STATUS_LABELS,
  INTERVIEW_TYPE_LABELS,
  MAX_ATTACHED,
} from "@/lib/validators/interview";
import { PRACTICE_STATUS_LABELS } from "@/lib/validators/question";
import { SKILL_STATUS_LABELS } from "@/lib/validators/skill";

export const metadata: Metadata = { title: "Interview · JobTrack" };

type Props = PageProps<"/dashboard/interviews/[id]">;

export default function InterviewPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <Link
        href="/dashboard/interviews"
        className="text-sm text-muted-foreground hover:underline"
      >
        ← Interview Preparation
      </Link>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <Interview params={params} />
      </Suspense>
    </main>
  );
}

function Remove({ action, label }: { action: () => Promise<void>; label: string }) {
  return (
    <form action={action}>
      <Button type="submit" variant="ghost" size="sm" aria-label={`Remove ${label}`}>
        Remove
      </Button>
    </form>
  );
}

async function Interview({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const [interview, options] = await Promise.all([
    getInterview(id),
    listAttachOptions(id),
  ]);
  if (!interview) notFound();

  const questions = interview.questions.map((q) => q.question);
  const progress = prepProgress(interview.checklist, questions);

  return (
    <article className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold break-words">
          {interview.application.company} · {interview.application.role}
        </h1>
        <p className="text-sm text-muted-foreground">
          {formatWhen(interview.scheduledAt)} ·{" "}
          {INTERVIEW_TYPE_LABELS[interview.type]} ·{" "}
          {INTERVIEW_STATUS_LABELS[interview.status]} · Outcome:{" "}
          {INTERVIEW_OUTCOME_LABELS[interview.outcome]}
        </p>
        <div className="flex gap-2">
          <Link
            href={`/dashboard/interviews/${interview.id}/edit`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Edit
          </Link>
          <DeleteButton
            action={removeInterview.bind(null, interview.id)}
            title="Delete this interview?"
            label="This interview"
          />
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Progress
            value={progress}
            aria-label={`Preparation ${progress}%`}
            className="max-w-64"
          />
          Prepared {progress}%
        </div>
      </header>

      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">Checklist</h2>
        <Checklist
          interviewId={interview.id}
          items={interview.checklist.map(({ id, text, done }) => ({
            id,
            text,
            done,
          }))}
        />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">Skills to revise</h2>
        {interview.skills.length === 0 && (
          <p className="text-sm text-muted-foreground">None attached yet.</p>
        )}
        <ul aria-label="Skills" className="flex flex-col gap-1">
          {interview.skills.map(({ skill }) => (
            <li key={skill.id} className="flex items-center gap-2 text-sm">
              <Link
                href={`/dashboard/learning/skills/${skill.id}`}
                className="min-w-0 flex-1 hover:underline"
              >
                {skill.name}
                <span className="text-muted-foreground">
                  {" "}
                  · {SKILL_STATUS_LABELS[skill.status]} ·{" "}
                  {skillProgress(skill.status, skill.topics)}%
                </span>
              </Link>
              <Remove
                label={skill.name}
                action={detachItem.bind(null, interview.id, "skill", skill.id)}
              />
            </li>
          ))}
        </ul>
        <AttachForm
          interviewId={interview.id}
          kind="skill"
          label="Attach a skill"
          options={Object.fromEntries(options.skills.map((s) => [s.id, s.name]))}
        />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">Topics to revise</h2>
        {interview.topics.length === 0 && (
          <p className="text-sm text-muted-foreground">None attached yet.</p>
        )}
        <ul aria-label="Topics" className="flex flex-col gap-1">
          {interview.topics.map(({ topic }) => (
            <li key={topic.id} className="flex items-center gap-2 text-sm">
              <span className="min-w-0 flex-1">
                {topic.name}
                <span className="text-muted-foreground">
                  {" "}
                  · {topic.skill.name} · {SKILL_STATUS_LABELS[topic.status]}
                </span>
              </span>
              <Remove
                label={topic.name}
                action={detachItem.bind(null, interview.id, "topic", topic.id)}
              />
            </li>
          ))}
        </ul>
        <AttachForm
          interviewId={interview.id}
          kind="topic"
          label="Attach a topic"
          options={Object.fromEntries(
            options.topics.map((t) => [t.id, `${t.skill.name}: ${t.name}`]),
          )}
        />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">Questions</h2>
        {questions.length === 0 && (
          <p className="text-sm text-muted-foreground">None attached yet.</p>
        )}
        <ul aria-label="Questions" className="flex flex-col gap-1">
          {questions.map((question) => (
            <li key={question.id} className="flex items-center gap-2 text-sm">
              <Link
                href={`/dashboard/learning/questions/${question.id}`}
                className="min-w-0 flex-1 break-words hover:underline"
              >
                {question.text}
                <span className="text-muted-foreground">
                  {" "}
                  · {PRACTICE_STATUS_LABELS[question.status]}
                </span>
              </Link>
              <Remove
                label={question.text}
                action={detachItem.bind(null, interview.id, "question", question.id)}
              />
            </li>
          ))}
        </ul>
        {questions.length < MAX_ATTACHED && (
          <form
            action={writeQuestion.bind(null, interview.id)}
            className="flex gap-2"
          >
            <Input
              name="text"
              placeholder="Write a question for this interview"
              aria-label="New question"
              maxLength={2000}
              required
            />
            <Button type="submit" variant="outline">
              Add
            </Button>
          </form>
        )}
        <AttachForm
          interviewId={interview.id}
          kind="question"
          label="Attach an existing question"
          options={Object.fromEntries(
            options.questions.map((q) => [q.id, q.text.slice(0, 80)]),
          )}
        />
      </section>

      <section>
        <h2 className="font-semibold">Notes</h2>
        <p className="text-sm whitespace-pre-wrap">
          {interview.notes ?? "No notes yet."}
        </p>
      </section>
      <section>
        <h2 className="font-semibold">Feedback</h2>
        <p className="text-sm whitespace-pre-wrap">
          {interview.feedback ?? "No feedback yet."}
        </p>
      </section>
    </article>
  );
}
