import type { Impact } from "@/lib/db";
import content from "@/lib/redesign/data/workPage.data";
import Eyebrow from "./Eyebrow";

export default function ProjectImpact({ impact }: { impact: Impact }) {
  const [lead, ...rest] = impact.stats;
  const title = impact.heading || content.project.impact;
  return (
    <section aria-label={title} className="flex flex-col gap-12 border-b border-rule bg-black px-7 py-20 font-body font-normal text-white">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap justify-between gap-3">
          <Eyebrow>{content.project.impact}</Eyebrow>
          {impact.period && <p className="text-label leading-4 text-ash uppercase">{impact.period}</p>}
        </div>
        {impact.heading && <h2 className="text-home-lead font-light tracking-tight">{impact.heading}</h2>}
      </div>
      <dl className="flex flex-col gap-12">
        <div data-motion="rise" className="flex flex-col gap-4 md:flex-row md:items-end md:gap-7">
          <dt className="text-work-lede font-light md:pb-3.5">{lead.label}</dt>
          <dd className="order-first min-w-0 font-display text-8xl wrap-break-word text-studio-orange md:text-project-hero">{lead.value}</dd>
          {lead.description && <dd className="text-base leading-6 text-ash md:ml-auto md:pb-3.5">{lead.description}</dd>}
        </div>
        {rest.length > 0 && (
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 lg:grid-cols-4">
            {rest.map((stat, index) => (
              <div key={index} className="flex min-w-0 flex-col gap-2 border-t border-rule pt-5">
                <dt className="text-lg leading-6.5">{stat.label}</dt>
                <dd className="order-first pb-2 font-display text-section-title wrap-break-word">{stat.value}</dd>
                {stat.description && <dd className="text-base leading-6 text-ash">{stat.description}</dd>}
              </div>
            ))}
          </div>
        )}
      </dl>
      {impact.source && <p className="text-label leading-5 text-ash">{impact.source}</p>}
    </section>
  );
}
