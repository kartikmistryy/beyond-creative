import type { Impact, Stat } from "@/lib/db";

const field = "w-full rounded-lg border border-line px-3 py-2 outline-none focus:border-blue";
const button = "grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line hover:border-ink disabled:opacity-30";
const empty: Impact = { heading: "", period: "", source: "", stats: [] };

const details = [
  { key: "heading", label: "Heading", placeholder: "Five months. Measurable impact." },
  { key: "period", label: "Period", placeholder: "13 Jul — 17 Dec 2026" },
  { key: "source", label: "Source note", placeholder: "Source: Meta Business Suite & YouTube Studio" },
] as const;

const columns = [
  { key: "value", label: "Number", placeholder: "758.7K", max: 20 },
  { key: "label", label: "Label", placeholder: "Total views", max: 80 },
  { key: "description", label: "Description", placeholder: "Across Facebook, Instagram & YouTube", max: 300 },
] as const;

export function ImpactFields({ value, onChange }: { value: Impact | null; onChange: (impact: Impact) => void }) {
  const impact = value ?? empty;
  const { stats } = impact;
  const setStats = (next: Stat[]) => onChange({ ...impact, stats: next });
  const moveUp = (i: number) => {
    const next = [...stats];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    setStats(next);
  };

  return (
    <div className="space-y-4 text-sm">
      <p className="text-muted">Shown below the hero. The first result is the big headline number. With no results, the section is hidden.</p>
      <ol className="space-y-3">
        {stats.map((stat, i) => (
          <li key={i} className="flex items-end gap-2 rounded-xl border border-line p-4">
            <div className="grid grow gap-3 md:grid-cols-3">
              {columns.map(({ key, label, placeholder, max }) => (
                <label key={key} className="grid gap-1">
                  <span className="text-muted">{label}</span>
                  <input
                    className={field}
                    placeholder={placeholder}
                    maxLength={max}
                    value={stat[key]}
                    onChange={(e) => setStats(stats.map((s, k) => (k === i ? { ...s, [key]: e.target.value } : s)))}
                  />
                </label>
              ))}
            </div>
            <button type="button" aria-label={`Move result ${i + 1} up`} disabled={i === 0} onClick={() => moveUp(i)} className={button}>↑</button>
            <button type="button" aria-label={`Remove result ${i + 1}`} onClick={() => setStats(stats.filter((_, k) => k !== i))} className={button}>✕</button>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setStats([...stats, { value: "", label: "", description: "" }])} className="text-blue hover:underline">
        + Add result
      </button>
      {stats.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {details.map(({ key, label, placeholder }) => (
            <label key={key} className="grid gap-1">
              <span className="text-muted">{label} (optional)</span>
              <input className={field} placeholder={placeholder} maxLength={300} value={impact[key]} onChange={(e) => onChange({ ...impact, [key]: e.target.value })} />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
