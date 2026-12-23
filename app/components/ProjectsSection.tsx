import { ArrowUpRight } from "lucide-react";
import { projects } from "../data/projects";
import ProjectExplorer from "./console/ProjectExplorer";

const cards = projects.map(({ slug, heading, subheading, summary, image, alt, results }) => (
  { slug, heading, subheading, summary, image, alt, results }
));

export default function ProjectsSection() {
  return (
    <>
      <ProjectExplorer projects={cards} />
      <a href="https://github.com/satwiksps" className="section-action">
        More Projects on GitHub <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </>
  );
}
