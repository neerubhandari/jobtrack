import type {
  SkillCategoryValue,
  StarterRole,
} from "@/lib/validators/skill";

type StarterSkill = {
  name: string;
  category: SkillCategoryValue;
  description: string;
};

const skill = (
  name: string,
  category: SkillCategoryValue,
  description: string,
): StarterSkill => ({ name, category, description });

const SHARED = [
  skill("JavaScript", "FUNDAMENTALS", "Language basics, closures, promises and modules."),
  skill("TypeScript", "FUNDAMENTALS", "Types, generics and narrowing."),
  skill("Data Structures and Algorithms", "FUNDAMENTALS", "The problems coding rounds are built on."),
  skill("Git", "DEVOPS", "Branches, merging, rebasing and pull requests."),
];

const FRONTEND = [
  skill("HTML and Accessibility", "FRONTEND", "Semantic markup, keyboard use and screen readers."),
  skill("CSS", "FRONTEND", "Layout with flexbox and grid, and responsive design."),
  skill("React", "FRONTEND", "Components, hooks, rendering and performance."),
  skill("Next.js", "FRONTEND", "Routing, server components and data fetching."),
  skill("Redux", "FRONTEND", "Predictable shared state with Redux Toolkit."),
  skill("Zustand", "FRONTEND", "Small, hook-based shared state."),
  skill("Tailwind CSS", "FRONTEND", "Utility-first styling."),
  skill("Frontend Testing", "TESTING", "Unit, component and end-to-end tests."),
];

const BACKEND = [
  skill("Node.js", "BACKEND", "The runtime, the event loop and streams."),
  skill("REST APIs", "BACKEND", "Resources, status codes, validation and errors."),
  skill("Authentication", "BACKEND", "Sessions, tokens and permissions."),
  skill("SQL", "DATABASES", "Queries, joins, indexes and transactions."),
  skill("PostgreSQL", "DATABASES", "Schema design and query plans."),
  skill("Backend Testing", "TESTING", "Unit and integration tests."),
  skill("Docker", "DEVOPS", "Images, containers and Compose."),
  skill("CI/CD", "DEVOPS", "Automated checks and deployment."),
  skill("Azure", "CLOUD", "App hosting, storage and identity."),
  skill("System Design", "SYSTEM_DESIGN", "Scaling, caching and trade-offs."),
];

const AI = [
  skill("LLM APIs", "AI", "Prompts, structured output, limits and costs."),
];

export const STARTER_SKILLS: Record<StarterRole, StarterSkill[]> = {
  FRONTEND: [...SHARED, ...FRONTEND],
  BACKEND: [...SHARED, ...BACKEND],
  FULL_STACK: [...SHARED, ...FRONTEND, ...BACKEND, ...AI],
};
