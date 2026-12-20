import type { Metadata } from "next";
import { Suspense } from "react";

import { TopicBrowser } from "@/app/dashboard/learning/topics/topic-browser";
import { toTopicRow } from "@/lib/topic-rows";
import { listTopics } from "@/lib/topics";

export const metadata: Metadata = { title: "Learning Topics · JobTrack" };

export default function TopicsPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Learning Topics</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <Topics />
      </Suspense>
    </main>
  );
}

async function Topics() {
  const topics = await listTopics();
  const now = new Date();
  return <TopicBrowser topics={topics.map((t) => toTopicRow(t, now))} />;
}
