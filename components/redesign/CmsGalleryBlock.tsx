import type { Block, Project } from "@/lib/db";
import CmsMedia from "./CmsMedia";
import ProjectLogoCard from "./ProjectLogoCard";

export default function CmsGalleryBlock({ block, project }: { block: Block; project: Project }) {
  const text = (
    <div className="flex flex-col gap-3.5 py-6 md:p-10">
      {block.heading && <h2 className="text-project-title font-light tracking-tight">{block.heading}</h2>}
      {block.text && <p className="whitespace-pre-line text-lg leading-6.5 text-ash">{block.text}</p>}
    </div>
  );
  if (block.layout === "text") return text;
  if (block.layout === "two-up")
    return (
      <div className="grid items-start gap-3 md:grid-cols-2">
        {block.media.map((media, index) => (
          <CmsMedia media={media} key={`${media.url}-${index}`} />
        ))}
      </div>
    );
  if (block.layout === "media-logo")
    return (
      <div className="flex flex-col gap-3 md:h-160 md:flex-row">
        <div className="relative aspect-3/4 overflow-hidden md:aspect-auto md:flex-1">
          <CmsMedia media={block.media[0]} className="size-full object-cover" />
        </div>
        <ProjectLogoCard project={project} />
      </div>
    );
  if (block.layout === "media-text")
    return (
      <div className="grid items-center gap-3 md:grid-cols-2">
        <div className={block.mediaRight ? "md:order-2" : ""}>
          <CmsMedia media={block.media[0]} />
        </div>
        {text}
      </div>
    );
  return (
    <div className={block.layout === "inset" ? "px-6 md:px-12" : ""}>
      <CmsMedia media={block.media[0]} />
    </div>
  );
}
