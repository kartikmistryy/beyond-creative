import { listProjects } from "@/lib/db";
import home from "./data/home.data";
import services from "./data/services.data";

export default async function loadHomePage() {
  const projects = (await listProjects()).filter((project) => project.featured);
  return { content: home, projects, services };
}
