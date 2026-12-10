import { readFileSync } from "node:fs";
import pg from "pg";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());
const url = process.env.DATABASE_MIGRATION_URL ?? process.env.DATABASE_URL;
if (!url) {
  console.error("Set DATABASE_MIGRATION_URL (owner role) in .env.local first.");
  process.exit(1);
}
const sql = readFileSync(new URL("../db/sql/harden.sql", import.meta.url), "utf8");
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query(sql);
  console.log("Database permissions applied.");
} finally {
  await client.end();
}
