import { ChevronLeft, ChevronRight } from "lucide-react";
import buildTimeline from "../components/projects/buildTimeline";
import ProjectTimeline from "../components/projects/ProjectTimeline";
import useProjectCarousel from "../components/projects/useProjectCarousel";
import ProjectTile from "../components/tiles/projectTile/ProjectTile";
import projectData from "./projectData";
import "./Projects.css";

const { projects, years } = buildTimeline(projectData);

export default function Projects() {
  const { viewportRef, cursorRef, selected, atEnd, select, step, followScroll } = useProjectCarousel(projects);
  if (!projects.length) return null;

  return (
    <div className="projects-carousel" role="region" aria-label="Projects" aria-roledescription="carousel">
      <button type="button" className="projects-arrow" onClick={() => step(-1)} aria-label="Previous project">
        <ChevronLeft size={30} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <div className="projects-viewport" ref={viewportRef} onScroll={followScroll} tabIndex={-1}>
        {projects.map((project, index) => (
          <ProjectTile
            key={project.externalLink}
            project={project}
            selected={index === selected}
            onSelect={() => select(index)}
          />
        ))}
      </div>
      <button type="button" className="projects-arrow" onClick={() => step(1)} aria-label="Next project">
        <ChevronRight size={30} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <ProjectTimeline projects={projects} years={years} cursorRef={cursorRef} selected={selected} onSelect={select} />
      {atEnd && (
        <button
          className="projects-return"
          type="button"
          onClick={() => {
            select(0, "auto");
            viewportRef.current.focus({ preventScroll: true });
          }}
        >
          scroll back :)
        </button>
      )}
    </div>
  );
}
