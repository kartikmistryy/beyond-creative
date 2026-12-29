import type { Metadata } from "next";
import { listProjects } from "@/lib/db";
import metadataContent from "@/lib/redesign/data/metadata.data";
import WorkHero from "@/components/redesign/WorkHero";
import WorkIndex from "@/components/redesign/WorkIndex";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: { absolute: metadataContent.work.title },
  description: metadataContent.work.description,
};

export default async function WorkPage() {
  const projects = await listProjects();
  return (
    <>
      <WorkHero projects={projects} />
      <WorkIndex projects={projects} />
    </>
  );
}
