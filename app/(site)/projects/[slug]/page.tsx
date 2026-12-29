import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, listProjects } from "@/lib/db";
import loadCmsProject from "@/lib/redesign/loadCmsProject";
import CmsProject from "@/components/redesign/CmsProject";

export const dynamic = "force-static";

// Built ahead of time; saving in /admin refreshes them.
export async function generateStaticParams() {
  return (await listProjects()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = await getProject({ slug: (await params).slug });
  return project ? { title: project.title, description: project.summary } : { title: "Project not found" };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const content = await loadCmsProject((await params).slug);
  if (!content) notFound();
  return <CmsProject content={content} />;
}
