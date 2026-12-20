import { toNameKey } from "@/lib/validators/fields";

// Keyed by the skill's name key.
const STARTER_TOPICS: Record<string, string[]> = {
  javascript: ["Scope and Closures", "The this Keyword", "Prototypes and Classes", "Promises and async/await", "The Event Loop", "Array and Object Methods", "Modules"],
  typescript: ["Basic Types", "Interfaces and Type Aliases", "Unions and Narrowing", "Generics", "Utility Types", "Strict Mode"],
  react: ["Components and JSX", "Props and State", "useState", "useEffect", "useMemo", "useCallback", "useRef", "Custom Hooks", "Context API", "React Rendering", "Performance Optimization", "Error Boundaries", "React Server Components"],
  "next.js": ["App Router", "Layouts and Pages", "Server and Client Components", "Data Fetching and Caching", "Server Actions", "Route Handlers", "Deployment"],
  redux: ["Store, Actions and Reducers", "Redux Toolkit", "Selectors", "Async Logic with Thunks", "RTK Query"],
  "node.js": ["The Event Loop", "Modules and npm", "Streams and Buffers", "Error Handling", "Express Middleware"],
  sql: ["SELECT and Filtering", "Joins", "Grouping and Aggregates", "Indexes", "Transactions", "Schema Design"],
};

export const starterTopics = (skillName: string) =>
  STARTER_TOPICS[toNameKey(skillName)] ?? [];
