import { defineConfig } from "drizzle-kit";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to run drizzle commands");
}

// Check if it's SQLite or MySQL
const isSQLite = connectionString.startsWith('file:') || connectionString.includes('sqlite');

export default defineConfig({
  schema: "./drizzle/schema.ts",
  out: "./drizzle",
  dialect: isSQLite ? "sqlite" : "mysql",
  dbCredentials: isSQLite ? {
    url: connectionString,
  } : {
    url: connectionString,
  },
});
