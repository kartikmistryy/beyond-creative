// Creates the CMS tables, and adds the launch projects if there are none yet. Safe to run again.
//   node --env-file=.env.local scripts/setup-db.mjs
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

await sql`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    approach TEXT NOT NULL DEFAULT '',
    website TEXT NOT NULL DEFAULT '',
    client TEXT NOT NULL DEFAULT '',
    year TEXT NOT NULL DEFAULT '',
    roles JSONB NOT NULL DEFAULT '[]',
    team JSONB NOT NULL DEFAULT '[]',
    tags JSONB NOT NULL DEFAULT '[]',
    logo JSONB,
    cover JSONB,
    hero JSONB,
    blocks JSONB NOT NULL DEFAULT '[]',
    credits JSONB NOT NULL DEFAULT '[]',
    impact JSONB,
    featured BOOLEAN NOT NULL DEFAULT false,
    published BOOLEAN NOT NULL DEFAULT true,
    sort INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;
await sql`
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT NOT NULL DEFAULT '',
    service TEXT NOT NULL DEFAULT '',
    budget TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new',
    notes TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;

const [{ n }] = await sql`SELECT count(*)::int AS n FROM projects`;
if (n === 0) {
  const projects = JSON.parse(readFileSync(new URL("./projects.seed.json", import.meta.url), "utf8"));
  const cols = Object.keys(projects[0]).join(", ");
  await sql.query(
    `INSERT INTO projects (${cols}) SELECT ${cols} FROM jsonb_populate_recordset(NULL::projects, $1::jsonb) ORDER BY sort`,
    [JSON.stringify(projects)],
  );
  console.log(`Added ${projects.length} projects.`);
} else {
  console.log(`Tables ready. Kept the ${n} projects already there.`);
}
