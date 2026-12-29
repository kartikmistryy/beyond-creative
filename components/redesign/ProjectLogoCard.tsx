import type { Project } from "@/lib/db";
import content from "@/lib/redesign/data/workPage.data";
import CoverImage from "./CoverImage";

export default function ProjectLogoCard({ project }: { project: Project }) {
  return (
    <div className="flex aspect-3/4 flex-col justify-between bg-studio-bg p-6 md:aspect-auto md:flex-1">
      <span aria-hidden="true" className="text-xl leading-5 text-studio-orange">+</span>
      <div className="relative size-45 self-center">
        <CoverImage media={project.logo} sizes="180px" className="object-contain" />
      </div>
      <p className="flex justify-between gap-4 text-label leading-4 text-ash uppercase">
        <span>{project.title}</span>
        <span>{content.project.mark}</span>
      </p>
    </div>
  );
}
