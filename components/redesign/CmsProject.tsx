import type loadCmsProject from "@/lib/redesign/loadCmsProject";
import CmsMedia from "./CmsMedia";
import CoverImage from "./CoverImage";
import CmsGalleryBlock from "./CmsGalleryBlock";
import ProjectHero from "./ProjectHero";
import ProjectImpact from "./ProjectImpact";
import ProjectCmsDetails from "./ProjectCmsDetails";
import NextProject from "./NextProject";

export default function CmsProject({
  content,
}: {
  content: NonNullable<Awaited<ReturnType<typeof loadCmsProject>>>;
}) {
  const { project, next } = content;
  const hero = project.hero ?? project.cover;
  return (
    <article>
      <ProjectHero title={project.title} summary={project.summary}>
        {hero?.type === "video" ? (
          <CmsMedia media={hero} className="size-full object-cover" />
        ) : (
          <CoverImage media={hero} loading="eager" fetchPriority="high" sizes="100vw" className="object-cover" />
        )}
      </ProjectHero>
      {project.impact && <ProjectImpact impact={project.impact} />}
      <div className="flex flex-col gap-10 bg-black px-7 pt-20 pb-40 font-body font-normal text-white lg:flex-row">
        <ProjectCmsDetails project={project} />
        <div className="flex min-w-0 grow flex-col gap-3">
          {project.blocks.map((block) => (
            <CmsGalleryBlock key={block.id} block={block} project={project} />
          ))}
        </div>
      </div>
      {next && <NextProject index={project.approach ? "05" : "04"} slug={next.slug} title={next.title} services={next.roles} />}
    </article>
  );
}
