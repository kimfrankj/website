import type { Metadata } from "next";
import { getProjects } from "@/lib/content";
import { Page } from "@/components/Page";
import { Sign } from "@/components/Sign";
import { ProjectRow } from "@/components/ProjectRow";

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects by Frank Kim.",
};

export default function Projects() {
  const projects = getProjects();

  return (
    <Page scene="projects" title="Projects" current="/projects">
      <ul className="signs">
        {projects.length === 0 ? <Sign title="Coming soon" /> : projects.map((p) => <ProjectRow key={p.slug} project={p} />)}
      </ul>
    </Page>
  );
}
