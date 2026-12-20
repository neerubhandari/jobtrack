import type { ApplicationStatusValue } from "@/lib/validators/application";
import {
  skillNameKey,
  type SkillCategoryValue,
  type SkillLevelValue,
  type SkillStatusValue,
} from "@/lib/validators/skill";

const DAY_MS = 24 * 60 * 60 * 1000;

/** How long a demo account lives before the cleanup job removes it. */
export const DEMO_LIFETIME_MS = DAY_MS;

// The .invalid domain can never receive mail.
export const DEMO_EMAIL_SUFFIX = "@demo.invalid";

export const demoEmail = (userId: string) =>
  `demo-${userId}${DEMO_EMAIL_SUFFIX}`;

type Sample = [
  company: string,
  role: string,
  status: ApplicationStatusValue,
  daysAgo: number,
  location: string,
  salary: string,
  contactPerson?: string,
  notes?: string,
];

// All companies and people are made up.
const SAMPLES: Sample[] = [
  ["Northwind", "Frontend Engineer", "OFFER", 21, "Dallas, TX", "$110k–$125k", "Sam Rivera", "Offer call went well."],
  ["Lumen Labs", "Full Stack Developer", "INTERVIEWING", 12, "Austin, TX (Remote)", "$120k–$140k", "Priya Shah", "Second round."],
  ["Harbor & Co", "Product Engineer", "INTERVIEWING", 9, "Boston, MA", "$105k–$120k"],
  ["Bluepeak", "Software Engineer", "APPLIED", 4, "Denver, CO", "$95k–$115k"],
  ["Fernway", "UI Engineer", "APPLIED", 2, "Remote", "$90k–$110k", "Alex Kim", "Referred by a friend."],
  ["Quillstone", "Web Developer", "APPLIED", 1, "Portland, OR", "$85k–$100k"],
  ["Marlow Systems", "Backend Engineer", "REJECTED", 18, "New York, NY", "$130k–$150k"],
  ["Orchard Works", "React Developer", "SAVED", 0, "Seattle, WA", "$100k–$120k", undefined, "Apply this week."],
];

type Extra = {
  followUpInDays: number;
  recruiterEmail?: string;
  recruiterPhone?: string;
  jobDescription?: string;
};

// By company. The .example domain can never receive mail, and the numbers are
// in the reserved fictional range.
const EXTRAS: Record<string, Extra> = {
  "Lumen Labs": {
    followUpInDays: 2,
    recruiterEmail: "priya.shah@lumenlabs.example",
    recruiterPhone: "555-0142",
    jobDescription:
      "We are looking for a Full Stack Developer to build our product with React, TypeScript and Node.js. You will work with PostgreSQL, write tests, and ship through CI/CD pipelines. Experience with Next.js and Docker is a plus.",
  },
  Bluepeak: { followUpInDays: -1 },
  Fernway: { followUpInDays: 5, recruiterEmail: "alex.kim@fernway.example" },
};

/** Sample data for a new demo account, dated relative to today. */
export function buildDemoApplications(userId: string, now: Date) {
  const today = Math.floor(now.getTime() / DAY_MS) * DAY_MS;

  return SAMPLES.map(
    ([company, role, status, daysAgo, location, salary, contact, notes]) => {
      const date = new Date(today - daysAgo * DAY_MS);
      return {
        userId,
        company,
        role,
        status,
        location,
        salary,
        jobType: "FULL_TIME" as const,
        contactPerson: contact ?? null,
        notes: notes ?? null,
        appliedAt: status === "SAVED" ? null : date,
        createdAt: date,
        recruiterEmail: EXTRAS[company]?.recruiterEmail ?? null,
        recruiterPhone: EXTRAS[company]?.recruiterPhone ?? null,
        jobDescription: EXTRAS[company]?.jobDescription ?? null,
        followUpAt: EXTRAS[company]
          ? new Date(today + EXTRAS[company].followUpInDays * DAY_MS)
          : null,
      };
    },
  );
}

type SkillSample = [
  name: string,
  category: SkillCategoryValue,
  status: SkillStatusValue,
  level: SkillLevelValue,
  confidence: number | null,
  daysAgo: number | null,
];

const SKILL_SAMPLES: SkillSample[] = [
  ["React", "FRONTEND", "PRACTICING", "INTERMEDIATE", 4, 1],
  ["TypeScript", "FUNDAMENTALS", "LEARNING", "INTERMEDIATE", 3, 2],
  ["Redux", "FRONTEND", "LEARNING", "BEGINNER", 2, 5],
  ["Zustand", "FRONTEND", "TO_LEARN", "BEGINNER", null, null],
  ["Node.js", "BACKEND", "READY", "INTERMEDIATE", 4, 8],
  ["Azure", "CLOUD", "TO_LEARN", "BEGINNER", 1, null],
];

/** Sample skills for a new demo account, dated relative to today. */
export function buildDemoSkills(userId: string, now: Date) {
  const today = Math.floor(now.getTime() / DAY_MS) * DAY_MS;

  return SKILL_SAMPLES.map(
    ([name, category, status, level, confidence, daysAgo]) => ({
      userId,
      name,
      nameKey: skillNameKey(name),
      category,
      status,
      level,
      confidence,
      lastStudiedAt:
        daysAgo === null ? null : new Date(today - daysAgo * DAY_MS),
    }),
  );
}

type TopicSample = [
  skill: string,
  name: string,
  status: SkillStatusValue,
  reviewInDays: number | null,
];

const TOPIC_SAMPLES: TopicSample[] = [
  ["React", "Components and JSX", "READY", null],
  ["React", "useEffect", "PRACTICING", -1],
  ["React", "Custom Hooks", "LEARNING", 3],
  ["React", "React Server Components", "TO_LEARN", null],
  ["Redux", "Redux Toolkit", "LEARNING", 0],
  ["Redux", "Selectors", "TO_LEARN", null],
];

/** Sample topics for the demo skills, given their ids by name key. */
export function buildDemoTopics(
  userId: string,
  skillIds: Map<string, string>,
  now: Date,
) {
  const today = Math.floor(now.getTime() / DAY_MS) * DAY_MS;

  return TOPIC_SAMPLES.flatMap(
    ([skill, name, status, reviewInDays], position) => {
      const skillId = skillIds.get(skillNameKey(skill));
      // The visitor may have renamed or deleted that skill.
      if (!skillId) return [];
      return {
        userId,
        skillId,
        name,
        nameKey: skillNameKey(name),
        status,
        position,
        nextReviewAt:
          reviewInDays === null
            ? null
            : new Date(today + reviewInDays * DAY_MS),
      };
    },
  );
}

/** Sample notes and links, attached to demo skills when they exist. */
export function buildDemoMaterial(
  userId: string,
  skillIds: Map<string, string>,
) {
  const about = (skill: string) => ({
    userId,
    skillId: skillIds.get(skillNameKey(skill)) ?? null,
  });

  return {
    notes: [
      {
        ...about("React"),
        title: "useEffect checklist",
        tags: ["hooks", "revision"],
        body: "## Before writing an effect\n\n- Can this be worked out **during render**?\n- Does it need cleanup?\n- Are all dependencies listed?",
      },
      {
        ...about("Redux"),
        title: "Redux or Zustand?",
        tags: ["state"],
        body: "Write your own comparison here: setup, boilerplate and when each fits.",
      },
    ],
    resources: [
      {
        ...about("React"),
        title: "React: useEffect reference",
        url: "https://react.dev/reference/react/useEffect",
        kind: "DOCUMENTATION" as const,
      },
      {
        ...about("Redux"),
        title: "Redux Toolkit documentation",
        url: "https://redux-toolkit.js.org/",
        kind: "DOCUMENTATION" as const,
      },
      {
        ...about("Azure"),
        title: "Microsoft Learn: Azure",
        url: "https://learn.microsoft.com/azure/",
        kind: "TUTORIAL" as const,
      },
    ],
  };
}

/** Sample practice questions, attached to demo skills when they exist. */
export function buildDemoQuestions(
  userId: string,
  skillIds: Map<string, string>,
) {
  const about = (skill: string) => ({
    userId,
    skillId: skillIds.get(skillNameKey(skill)) ?? null,
  });

  return [
    {
      ...about("React"),
      text: "What causes a component to re-render?",
      type: "CONCEPTUAL" as const,
      status: "PRACTICING" as const,
      confidence: 3,
      answer: "Its state changes, its parent renders, or a context it reads changes.",
    },
    {
      ...about("React"),
      text: "When should you not use useEffect?",
      reference: "When the value can be worked out during render, or the code belongs in an event handler.",
      reviewLater: true,
    },
    {
      ...about("TypeScript"),
      text: "How does unknown differ from any?",
      type: "CONCEPTUAL" as const,
      reference: "unknown must be narrowed before use. any turns type checking off.",
    },
    {
      ...about("Redux"),
      text: "When would you choose Redux over React Context?",
      type: "SCENARIO" as const,
      difficulty: "HARD" as const,
    },
  ];
}

/** True only for anonymous accounts past their lifetime. */
export function isExpiredDemo(
  user: { is_anonymous?: boolean; created_at: string },
  now: Date,
) {
  return (
    user.is_anonymous === true &&
    now.getTime() - Date.parse(user.created_at) > DEMO_LIFETIME_MS
  );
}

type InterviewSample = [
  company: string,
  type: "HR" | "TECHNICAL",
  inDays: number,
  hour: number,
  skills: string[],
];

// For the applications that are at the interview stage.
const INTERVIEW_SAMPLES: InterviewSample[] = [
  ["Lumen Labs", "TECHNICAL", 3, 10, ["React", "TypeScript"]],
  ["Harbor & Co", "HR", 6, 14, []],
];

/**
 * Sample interviews for the demo applications, given their ids by company.
 * The checklist and attached skills are added by the caller.
 */
export function buildDemoInterviews(
  userId: string,
  applicationIds: Map<string, string>,
  now: Date,
) {
  const today = Math.floor(now.getTime() / DAY_MS) * DAY_MS;

  return INTERVIEW_SAMPLES.flatMap(([company, type, inDays, hour, skills]) => {
    const applicationId = applicationIds.get(company);
    // The visitor may have deleted that application.
    if (!applicationId) return [];
    return {
      userId,
      applicationId,
      type,
      scheduledAt: new Date(today + inDays * DAY_MS + hour * 60 * 60 * 1000),
      skills,
    };
  });
}
