import Link from "next/link";

import { QuestionList } from "@/app/dashboard/learning/questions/question-list";
import { StarterQuestionsButton } from "@/app/dashboard/learning/questions/starter-questions-button";
import { buttonVariants } from "@/components/ui/button";
import { toQuestionRow } from "@/lib/question-rows";
import { listQuestions } from "@/lib/questions";
import { cn } from "@/lib/utils";

/** The interview questions for one skill or topic. */
export async function AboutQuestions({
  skillId,
  topicId,
  starterSkillId,
}: {
  skillId?: string;
  topicId?: string;
  starterSkillId?: string;
}) {
  const questions = await listQuestions(topicId ? { topicId } : { skillId });
  const about = topicId ? `topic:${topicId}` : `skill:${skillId}`;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Interview questions</h2>
        <div className="flex flex-wrap items-center gap-2">
          {starterSkillId && (
            <StarterQuestionsButton skillId={starterSkillId} />
          )}
          <Link
            href={`/dashboard/learning/questions/new?about=${about}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Add question
          </Link>
        </div>
      </div>
      {questions.length === 0 ? (
        <p className="text-sm text-muted-foreground">No questions yet.</p>
      ) : (
        <QuestionList questions={questions.map(toQuestionRow)} />
      )}
    </section>
  );
}
