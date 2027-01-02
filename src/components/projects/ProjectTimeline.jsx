import { Star } from "lucide-react";
import "./ProjectTimeline.css";

function ProjectMarker({ project, index }) {
  return (
    <span
      className="project-point"
      data-index={index}
      style={{ left: `${project.position * 100}%` }}
      title={`${project.dateLabel} · ${project.projectTitle}`}
    >
      {project.featured && (
        <span className="project-pin">
          <Star size={14} fill="currentColor" aria-hidden="true" />
          <time dateTime={project.date}>{project.dateLabel.split(" ")[0]}</time>
        </span>
      )}
    </span>
  );
}

export default function ProjectTimeline({ projects, years, cursorRef, selected, onSelect }) {
  const current = projects[selected];

  function scrub(event) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const position = (event.clientX - left) / width;
    const right = projects.findIndex(project => project.position >= position);
    if (right === -1) return onSelect(projects.length - 1);
    if (right === 0) return onSelect(0);
    const start = projects[right - 1].position;
    const fraction = (position - start) / (projects[right].position - start);
    onSelect(right - 1 + fraction);
  }

  function startScrubbing(event) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const marker = event.target.closest(".project-point");
    if (marker) onSelect(Number(marker.dataset.index));
    else scrub(event);
  }

  function navigate(event) {
    const targets = {
      ArrowLeft: selected - 1,
      ArrowDown: selected - 1,
      ArrowRight: selected + 1,
      ArrowUp: selected + 1,
      Home: 0,
      End: projects.length - 1,
    };
    if (!(event.key in targets)) return;
    event.preventDefault();
    onSelect(Math.max(0, Math.min(targets[event.key], projects.length - 1)));
  }

  return (
    <div className="projects-timeline">
      <div
        className="project-scrubber"
        role="slider"
        tabIndex={0}
        aria-label="Project timeline, newest first"
        aria-valuemin={1}
        aria-valuemax={projects.length}
        aria-valuenow={selected + 1}
        aria-valuetext={`${current.dateLabel}, ${current.projectTitle}`}
        onKeyDown={navigate}
        onPointerDown={startScrubbing}
        onPointerMove={event => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) scrub(event);
        }}
      >
        {projects.map((project, index) => (
          <ProjectMarker key={project.externalLink} project={project} index={index} />
        ))}
        <span className="project-cursor" ref={cursorRef} style={{ left: `${projects[0].position * 100}%` }} />
      </div>
      <div className="project-years">
        {years.map(year => (
          <span key={year} aria-current={current.year === year ? "true" : undefined}>
            {year}
          </span>
        ))}
      </div>
    </div>
  );
}
