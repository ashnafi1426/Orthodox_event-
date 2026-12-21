import fs from "node:fs";
import { defineConfig, env } from "prisma/config";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}
if (fs.existsSync(".env")) {
  process.loadEnvFile(".env");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
