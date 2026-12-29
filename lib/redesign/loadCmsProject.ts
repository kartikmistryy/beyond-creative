import { getProject, listProjects } from "@/lib/db";

export default async function loadCmsProject(slug: string) {
  const [project, projects] = await Promise.all([getProject({ slug }), listProjects()]);
  if (!project) return null;
  const index = projects.findIndex((item) => item.id === project.id);
  return { project, next: projects.length > 1 ? projects[(index + 1) % projects.length] : null };
}
