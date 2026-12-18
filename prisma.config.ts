import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: ".env.local", quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Migrations need a session connection. Left unset so that
  // `prisma generate` still works without database credentials (CI, installs).
  datasource: { url: process.env.DIRECT_URL },
});
