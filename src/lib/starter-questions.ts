import { toNameKey } from "@/lib/validators/fields";
import type {
  DifficultyValue,
  QuestionTypeValue,
} from "@/lib/validators/question";

type Starter = [QuestionTypeValue, DifficultyValue, string];

// No answers on purpose: writing them is the practice. Keyed by skill name key.
const STARTER_QUESTIONS: Record<string, Starter[]> = {
  javascript: [
    ["CONCEPTUAL", "EASY", "What is the difference between let, const and var?"],
    ["CONCEPTUAL", "MEDIUM", "What is a closure, and where have you used one?"],
    ["CONCEPTUAL", "MEDIUM", "How does the event loop handle promises and timers?"],
    ["CODING", "MEDIUM", "Write a debounce function."],
    ["TECHNICAL", "HARD", "How is the value of this decided?"],
  ],
  typescript: [
    ["CONCEPTUAL", "EASY", "What is the difference between an interface and a type alias?"],
    ["CONCEPTUAL", "MEDIUM", "How does unknown differ from any?"],
    ["TECHNICAL", "MEDIUM", "What is type narrowing? Give two ways to do it."],
    ["CODING", "MEDIUM", "Write a generic function that returns the last item of an array."],
    ["TECHNICAL", "HARD", "What are discriminated unions useful for?"],
  ],
  react: [
    ["CONCEPTUAL", "EASY", "What is the difference between props and state?"],
    ["CONCEPTUAL", "MEDIUM", "What causes a component to re-render?"],
    ["TECHNICAL", "MEDIUM", "When should you not use useEffect?"],
    ["SCENARIO", "HARD", "A long list is slow to update. How would you find the cause and fix it?"],
    ["CODING", "MEDIUM", "Build a custom hook that fetches data and handles loading and errors."],
  ],
};

export const starterQuestions = (skillName: string) =>
  STARTER_QUESTIONS[toNameKey(skillName)] ?? [];
