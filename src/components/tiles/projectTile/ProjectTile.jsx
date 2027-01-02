import { ArrowUpRight, Plus, Star } from "lucide-react";
import ExpandableTile from "../expandableTile/ExpandableTile";
import "./ProjectTile.css";

const languageColors = {
  JavaScript: "#d3b333", HTML: "#e34c26", CSS: "#563d7c", Python: "#3572A5",
  TypeScript: "#2b7489", C: "#555555", "C++": "#f34b7d", Java: "#b07219",
};

export default function ProjectTile({ project, selected, onSelect }) {
  const { projectTitle, date, featured, description, languages = {}, externalLink, linkLabel } = project;
  const summary = (showStar = false) => (
    <>
      <div className="project-meta">
        <time dateTime={date}>{project.dateLabel}</time>
        {showStar && (
          <span className="project-featured" title="Featured project" role="img" aria-label="Featured project">
            <Star size={13} fill="currentColor" aria-hidden="true" />
          </span>
        )}
      </div>
      <h3 className="project-tile-title">{projectTitle}</h3>
      <p className="project-description">{description}</p>
    </>
  );

  return (
    <ExpandableTile
      label={projectTitle}
      selected={selected}
      onSelect={onSelect}
      content={
        <>
          {summary(featured)}
          <Plus className="project-plus" size={18} strokeWidth={1.5} aria-hidden="true" />
        </>
      }
      expandedContent={
        <>
          {summary()}
          <div className="language-bar" aria-hidden="true">
            {Object.entries(languages).map(([lang, percent]) => (
              <span key={lang} style={{ width: `${percent}%`, background: languageColors[lang] || "#999" }} />
            ))}
          </div>
          <ul className="lang-list">
            {Object.entries(languages).map(([lang, percent]) => (
              <li key={lang}>
                <span style={{ background: languageColors[lang] || "#999" }} />
                {lang} {percent}%
              </li>
            ))}
          </ul>
          <a className="expanded-link" href={externalLink} target="_blank" rel="noopener noreferrer">
            {linkLabel || "View on GitHub"} <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </>
      }
    />
  );
}
