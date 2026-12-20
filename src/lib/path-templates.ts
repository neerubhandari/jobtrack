import type { PathKindValue, PriorityValue } from "@/lib/validators/path";
import type { SkillCategoryValue } from "@/lib/validators/skill";

type TemplateSkill = { name: string; category: SkillCategoryValue };
type TemplateStage = {
  name: string;
  priority: PriorityValue;
  skills: TemplateSkill[];
};

const skills = (
  category: SkillCategoryValue,
  ...names: string[]
): TemplateSkill[] => names.map((name) => ({ name, category }));

// Names match the starter lists, so adding a path reuses existing skills.
export const PATH_TEMPLATES: Record<PathKindValue, TemplateStage[]> = {
  FRONTEND_FULL_STACK: [
    {
      name: "Core language",
      priority: "HIGH",
      skills: [
        ...skills("FUNDAMENTALS", "JavaScript", "TypeScript"),
        ...skills("DEVOPS", "Git"),
      ],
    },
    {
      name: "React and Next.js",
      priority: "HIGH",
      skills: skills("FRONTEND", "React", "Next.js", "Redux", "Zustand", "Frontend Architecture"),
    },
    {
      name: "Backend and data",
      priority: "HIGH",
      skills: [
        ...skills("BACKEND", "Node.js", "Express", "REST APIs"),
        ...skills("DATABASES", "SQL"),
      ],
    },
    {
      name: "Testing and delivery",
      priority: "MEDIUM",
      skills: [
        ...skills("TESTING", "Frontend Testing", "Backend Testing"),
        ...skills("DEVOPS", "CI/CD", "Docker"),
      ],
    },
    {
      name: "Cloud",
      priority: "LOW",
      skills: skills("CLOUD", "Cloud Fundamentals", "Azure"),
    },
  ],
  AI_ENGINEERING: [
    {
      name: "Python foundations",
      priority: "MEDIUM",
      skills: [
        ...skills("FUNDAMENTALS", "Python", "Object-Oriented Programming", "Data Structures and Algorithms"),
        ...skills("DATABASES", "SQL"),
      ],
    },
    {
      name: "Math and data",
      priority: "LOW",
      skills: [
        ...skills("FUNDAMENTALS", "Mathematics and Statistics"),
        ...skills("AI", "NumPy", "Pandas"),
      ],
    },
    {
      name: "Machine learning",
      priority: "LOW",
      skills: skills("AI", "Machine Learning", "Scikit-learn"),
    },
    {
      name: "Deep learning and NLP",
      priority: "LOW",
      skills: skills("AI", "Deep Learning", "PyTorch", "NLP and Transformers"),
    },
    {
      name: "LLM applications",
      priority: "LOW",
      skills: skills("AI", "LLM Fundamentals", "Embeddings and Vector Databases", "RAG", "AI Agents and Tool Calling", "AI Evaluation and Deployment"),
    },
  ],
};

/** [skill, what to learn before it]. Applied when both are in the path. */
export const TEMPLATE_PREREQUISITES: [string, string][] = [
  ["TypeScript", "JavaScript"],
  ["React", "JavaScript"],
  ["Next.js", "React"],
  ["Redux", "React"],
  ["Zustand", "React"],
  ["Express", "Node.js"],
  ["Object-Oriented Programming", "Python"],
  ["NumPy", "Python"],
  ["Pandas", "NumPy"],
  ["Machine Learning", "Python"],
  ["Machine Learning", "Mathematics and Statistics"],
  ["Scikit-learn", "Machine Learning"],
  ["Deep Learning", "Machine Learning"],
  ["PyTorch", "Deep Learning"],
  ["NLP and Transformers", "Deep Learning"],
  ["RAG", "LLM Fundamentals"],
  ["RAG", "Embeddings and Vector Databases"],
  ["AI Agents and Tool Calling", "LLM Fundamentals"],
];
