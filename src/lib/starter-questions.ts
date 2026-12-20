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
  "next.js": [
    ["CONCEPTUAL", "EASY", "What is the difference between a server component and a client component?"],
    ["TECHNICAL", "MEDIUM", "How does caching work for data fetched in the App Router?"],
    ["TECHNICAL", "MEDIUM", "When would you use a server action instead of a route handler?"],
    ["SCENARIO", "HARD", "A page is slow to first load. How would you investigate and improve it?"],
  ],
  redux: [
    ["CONCEPTUAL", "EASY", "What problem does Redux solve, and when is it too much?"],
    ["TECHNICAL", "MEDIUM", "Why must reducers be pure?"],
    ["TECHNICAL", "MEDIUM", "What does Redux Toolkit remove compared with hand-written Redux?"],
    ["CODING", "MEDIUM", "Write a slice with an async thunk that loads a list."],
  ],
  zustand: [
    ["CONCEPTUAL", "EASY", "How does Zustand differ from Redux?"],
    ["TECHNICAL", "MEDIUM", "How do selectors prevent unnecessary re-renders?"],
    ["CODING", "MEDIUM", "Write a Zustand store for a shopping cart."],
  ],
  "frontend architecture": [
    ["SCENARIO", "MEDIUM", "How would you structure a large React app so several teams can work on it?"],
    ["CONCEPTUAL", "MEDIUM", "How do you decide between local state, context and a state library?"],
    ["SCENARIO", "HARD", "How would you add a design system to an existing app step by step?"],
  ],
  "node.js": [
    ["CONCEPTUAL", "EASY", "Why is Node.js single-threaded, and how does it still handle many requests?"],
    ["TECHNICAL", "MEDIUM", "What is the difference between process.nextTick, setImmediate and setTimeout?"],
    ["TECHNICAL", "MEDIUM", "How do streams help with large files?"],
    ["SCENARIO", "HARD", "A CPU-heavy task is blocking your API. What do you do?"],
  ],
  express: [
    ["CONCEPTUAL", "EASY", "What is middleware, and how is the order important?"],
    ["TECHNICAL", "MEDIUM", "How do you handle errors in async routes?"],
    ["CODING", "MEDIUM", "Write middleware that validates a request body and rejects bad input."],
  ],
  "rest apis": [
    ["CONCEPTUAL", "EASY", "What is the difference between PUT and PATCH?"],
    ["TECHNICAL", "MEDIUM", "Which status codes would you return for validation, auth and missing-resource errors?"],
    ["SCENARIO", "MEDIUM", "How would you design pagination for a large list?"],
    ["TECHNICAL", "HARD", "How do you make a POST endpoint idempotent?"],
  ],
  sql: [
    ["CONCEPTUAL", "EASY", "What is the difference between INNER JOIN and LEFT JOIN?"],
    ["CODING", "MEDIUM", "Find the second highest salary in a table."],
    ["TECHNICAL", "MEDIUM", "How does an index speed up a query, and what does it cost?"],
    ["CONCEPTUAL", "HARD", "What do the transaction isolation levels prevent?"],
  ],
  postgresql: [
    ["TECHNICAL", "MEDIUM", "How do you read an EXPLAIN ANALYZE plan?"],
    ["TECHNICAL", "MEDIUM", "When would you use a JSONB column?"],
    ["CONCEPTUAL", "HARD", "What is MVCC?"],
  ],
  git: [
    ["CONCEPTUAL", "EASY", "What is the difference between merge and rebase?"],
    ["SCENARIO", "MEDIUM", "You committed to the wrong branch. How do you fix it?"],
    ["TECHNICAL", "MEDIUM", "What does git reset do compared with git revert?"],
  ],
  "frontend testing": [
    ["CONCEPTUAL", "EASY", "What is the difference between unit, integration and end-to-end tests?"],
    ["TECHNICAL", "MEDIUM", "Why query by role in React Testing Library?"],
    ["SCENARIO", "MEDIUM", "A test fails only in CI. How do you track it down?"],
  ],
  "backend testing": [
    ["CONCEPTUAL", "EASY", "What should you mock in an API test, and what should you not?"],
    ["SCENARIO", "MEDIUM", "How would you test code that talks to a database?"],
  ],
  "ci/cd": [
    ["CONCEPTUAL", "EASY", "What is the difference between continuous delivery and continuous deployment?"],
    ["SCENARIO", "MEDIUM", "Design a pipeline for a Next.js app."],
    ["TECHNICAL", "MEDIUM", "How do you handle secrets in a pipeline?"],
  ],
  docker: [
    ["CONCEPTUAL", "EASY", "What is the difference between an image and a container?"],
    ["TECHNICAL", "MEDIUM", "How do you keep a Docker image small?"],
    ["TECHNICAL", "MEDIUM", "What does Docker Compose add?"],
  ],
  "cloud fundamentals": [
    ["CONCEPTUAL", "EASY", "What are IaaS, PaaS and SaaS?"],
    ["SCENARIO", "MEDIUM", "How would you host a web app so it keeps working if one data centre fails?"],
  ],
  azure: [
    ["CONCEPTUAL", "EASY", "When would you pick App Service over Azure Functions?"],
    ["TECHNICAL", "MEDIUM", "How do managed identities replace stored credentials?"],
    ["SCENARIO", "MEDIUM", "How would you deploy a Next.js app to Azure?"],
  ],
  css: [
    ["CONCEPTUAL", "EASY", "How do flexbox and grid differ, and when do you use each?"],
    ["TECHNICAL", "MEDIUM", "How is specificity calculated?"],
  ],
  "html and accessibility": [
    ["CONCEPTUAL", "EASY", "Why use semantic elements?"],
    ["SCENARIO", "MEDIUM", "How would you make a custom dropdown usable by keyboard and screen reader?"],
  ],
  authentication: [
    ["CONCEPTUAL", "MEDIUM", "What is the difference between sessions and JWTs?"],
    ["TECHNICAL", "MEDIUM", "How should passwords be stored?"],
    ["TECHNICAL", "HARD", "How does the OAuth authorisation code flow work?"],
  ],
  "system design": [
    ["SCENARIO", "MEDIUM", "Design a URL shortener."],
    ["SCENARIO", "HARD", "Design a notification system that sends millions of messages."],
    ["CONCEPTUAL", "MEDIUM", "When would you add a cache, and what can go wrong?"],
  ],
  python: [
    ["CONCEPTUAL", "EASY", "What is the difference between a list, a tuple and a set?"],
    ["TECHNICAL", "MEDIUM", "How do generators work, and why use them?"],
    ["CODING", "MEDIUM", "Count word frequencies in a text file."],
    ["TECHNICAL", "HARD", "What does the GIL mean for threads?"],
  ],
  "object-oriented programming": [
    ["CONCEPTUAL", "EASY", "What are the four pillars of object-oriented programming?"],
    ["CONCEPTUAL", "MEDIUM", "When would you prefer composition over inheritance?"],
  ],
  "data structures and algorithms": [
    ["CODING", "EASY", "Two Sum: find two numbers in an array that add up to a target."],
    ["CODING", "MEDIUM", "Check whether a string of brackets is balanced."],
    ["CODING", "MEDIUM", "Reverse a linked list."],
    ["CONCEPTUAL", "MEDIUM", "What is the time complexity of common operations on a hash map?"],
    ["CODING", "HARD", "Find the longest substring without repeating characters."],
  ],
  "mathematics and statistics": [
    ["CONCEPTUAL", "EASY", "What is the difference between mean, median and mode?"],
    ["CONCEPTUAL", "MEDIUM", "What does a p-value tell you?"],
    ["CONCEPTUAL", "MEDIUM", "Why does a gradient point towards the steepest increase?"],
  ],
  numpy: [
    ["CONCEPTUAL", "EASY", "Why is a NumPy array faster than a Python list?"],
    ["TECHNICAL", "MEDIUM", "What is broadcasting?"],
  ],
  pandas: [
    ["CODING", "EASY", "Select rows where a column is above a value."],
    ["TECHNICAL", "MEDIUM", "How do you handle missing values, and what are the trade-offs?"],
    ["CODING", "MEDIUM", "Group by a column and compute the mean of another."],
  ],
  "machine learning": [
    ["CONCEPTUAL", "EASY", "What is the difference between supervised and unsupervised learning?"],
    ["CONCEPTUAL", "MEDIUM", "What is overfitting, and how do you reduce it?"],
    ["TECHNICAL", "MEDIUM", "When is accuracy a poor metric?"],
    ["CONCEPTUAL", "HARD", "Explain the bias and variance trade-off."],
  ],
  "scikit-learn": [
    ["TECHNICAL", "MEDIUM", "Why use a Pipeline?"],
    ["TECHNICAL", "MEDIUM", "How does cross-validation help, and how can data leak into it?"],
  ],
  "deep learning": [
    ["CONCEPTUAL", "EASY", "What does a neural network layer do?"],
    ["CONCEPTUAL", "MEDIUM", "How does backpropagation work?"],
    ["TECHNICAL", "MEDIUM", "What are vanishing gradients?"],
  ],
  pytorch: [
    ["CONCEPTUAL", "EASY", "What is a tensor, and what does autograd track?"],
    ["CODING", "MEDIUM", "Write a basic training loop."],
  ],
  "nlp and transformers": [
    ["CONCEPTUAL", "MEDIUM", "What is self-attention?"],
    ["CONCEPTUAL", "MEDIUM", "How does tokenisation affect a model?"],
    ["TECHNICAL", "HARD", "When would you fine-tune instead of prompt?"],
  ],
  "llm fundamentals": [
    ["CONCEPTUAL", "EASY", "What is a context window?"],
    ["CONCEPTUAL", "MEDIUM", "What does temperature change?"],
    ["SCENARIO", "MEDIUM", "How would you reduce hallucinations in an answer feature?"],
  ],
  "llm apis": [
    ["TECHNICAL", "MEDIUM", "How do you get reliable structured output from a model?"],
    ["SCENARIO", "MEDIUM", "How would you handle rate limits and keep costs down?"],
  ],
  "embeddings and vector databases": [
    ["CONCEPTUAL", "EASY", "What is an embedding?"],
    ["TECHNICAL", "MEDIUM", "How do you choose a chunk size?"],
    ["TECHNICAL", "HARD", "How does approximate nearest-neighbour search trade accuracy for speed?"],
  ],
  rag: [
    ["CONCEPTUAL", "EASY", "What is RAG, and why use it instead of fine-tuning?"],
    ["SCENARIO", "MEDIUM", "Answers cite the wrong documents. How do you debug retrieval?"],
    ["TECHNICAL", "HARD", "How would you evaluate a RAG system?"],
  ],
  "ai agents and tool calling": [
    ["CONCEPTUAL", "MEDIUM", "How does tool calling work end to end?"],
    ["SCENARIO", "HARD", "How would you stop an agent from looping or taking unsafe actions?"],
  ],
  "ai evaluation and deployment": [
    ["SCENARIO", "MEDIUM", "How would you build an evaluation set for a support chatbot?"],
    ["TECHNICAL", "HARD", "What is prompt injection, and how do you defend against it?"],
    ["SCENARIO", "MEDIUM", "What would you monitor after launching an LLM feature?"],
  ],
};

export const starterQuestions = (skillName: string) =>
  STARTER_QUESTIONS[toNameKey(skillName)] ?? [];
