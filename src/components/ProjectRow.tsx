import type { Entry } from "@/lib/content";
import type { ProjectMeta } from "@/lib/schema";
import { Sign } from "./Sign";

/** One project in the Projects list; the ones still being built get the yellow sign. */
export function ProjectRow({ project }: { project: Entry<ProjectMeta> }) {
  return (
    <Sign
      href={`/projects/${project.slug}`}
      titleAs="h2"
      now={project.status === "building"}
      title={project.title}
      note={<><span className="capitalize">{project.status}</span> · {project.year}</>}
    />
  );
}
