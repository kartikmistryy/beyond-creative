import { neon } from "@neondatabase/serverless";

// Neon Postgres. Tables come from scripts/setup-db.mjs.
// no-store: Next otherwise keeps query results between builds, so a deploy could publish old content.
// Public pages that read projects set `dynamic = "force-static"` to stay prebuilt; saving in /admin refreshes them.
const sql = neon(process.env.DATABASE_URL ?? "", { fetchOptions: { cache: "no-store" } });

export type MediaType = "image" | "video";
export type Media = { url: string; type: MediaType; alt?: string };

export const LAYOUTS = {
  full: "Full bleed — 1 media",
  inset: "Inset — 1 media with margins",
  "two-up": "Half bleed — 2 media",
  "media-text": "Half bleed — 1 media + 1 text",
  "media-logo": "Half bleed — 1 media + the client logo",
  text: "Text only",
} as const;
export type Layout = keyof typeof LAYOUTS;

export type Block = {
  id: string;
  layout: Layout;
  media: Media[];
  text?: string;
  heading?: string;
  mediaRight?: boolean; // media-text: put the media on the right
};

export type Credit = { role: string; name: string };

/** Results band on the project page. The first stat is the headline number. */
export type Stat = { value: string; label: string; description: string };
export type Impact = { heading: string; period: string; source: string; stats: Stat[] };

export type Project = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  description: string;
  approach: string;
  website: string;
  client: string;
  year: string;
  roles: string[];
  team: string[];
  tags: string[];
  logo: Media | null;
  cover: Media | null;
  hero: Media | null;
  blocks: Block[];
  credits: Credit[];
  impact: Impact | null;
  featured: boolean;
  published: boolean;
  sort: number;
};

export const LEAD_STATUSES = ["new", "contacted", "proposal", "won", "lost"] as const;
export type Lead = {
  id: number;
  name: string;
  email: string;
  company: string;
  service: string;
  budget: string;
  message: string;
  status: (typeof LEAD_STATUSES)[number];
  notes: string;
  created_at: Date;
};

const COLUMNS = [
  "slug", "title", "summary", "description", "approach", "website", "client", "year", "roles", "team", "tags",
  "logo", "cover", "hero", "blocks", "credits", "impact", "featured", "published", "sort",
] as const satisfies readonly (keyof Project)[];
const SELECT = `SELECT id, ${COLUMNS.join(", ")} FROM projects`;

export async function listProjects({ all = false } = {}) {
  return (await sql.query(`${SELECT} ${all ? "" : "WHERE published"} ORDER BY sort, id DESC`)) as Project[];
}

export async function getProject(by: { slug: string } | { id: number }, { all = false } = {}) {
  const [col, val] = "slug" in by ? ["slug", by.slug] : ["id", by.id];
  const rows = await sql.query(`${SELECT} WHERE ${col} = $1 ${all ? "" : "AND published"}`, [val]);
  return (rows[0] as Project | undefined) ?? null;
}

export async function saveProject(p: Omit<Project, "id"> & { id?: number }) {
  // Stringify JSON columns ourselves: the driver would send a plain array as a Postgres array.
  const vals = COLUMNS.map((c) => (typeof p[c] === "object" && p[c] !== null ? JSON.stringify(p[c]) : p[c]));
  if (p.id) {
    const set = COLUMNS.map((c, i) => `${c} = $${i + 1}`).join(", ");
    await sql.query(`UPDATE projects SET ${set}, updated_at = now() WHERE id = $${vals.length + 1}`, [...vals, p.id]);
    return p.id;
  }
  const params = COLUMNS.map((_, i) => `$${i + 1}`).join(", ");
  const rows = await sql.query(`INSERT INTO projects (${COLUMNS.join(", ")}) VALUES (${params}) RETURNING id`, vals);
  return rows[0].id as number;
}

export const deleteProject = (id: number) => sql`DELETE FROM projects WHERE id = ${id}`;
export const slugTaken = async (slug: string, id = 0) =>
  (await sql`SELECT 1 FROM projects WHERE slug = ${slug} AND id <> ${id}`).length > 0;

export const listLeads = async () => (await sql`SELECT * FROM leads ORDER BY id DESC`) as Lead[];
export const addLead = (l: Pick<Lead, "name" | "email" | "company" | "service" | "budget" | "message">) =>
  sql`INSERT INTO leads (name, email, company, service, budget, message)
      VALUES (${l.name}, ${l.email}, ${l.company}, ${l.service}, ${l.budget}, ${l.message})`;
export const updateLead = (id: number, status: string, notes: string) =>
  sql`UPDATE leads SET status = ${status}, notes = ${notes} WHERE id = ${id}`;
export const deleteLead = (id: number) => sql`DELETE FROM leads WHERE id = ${id}`;
