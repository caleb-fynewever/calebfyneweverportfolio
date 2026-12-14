import "./Projects.css";
import ProjectTile from "../components/tiles/projectTile/ProjectTile";

const projects = [
  ["Gopher Motorsports - SWM Board Design + Firmware", { C: 96.5, Other: 3.5 }, "https://github.com/gopher-motorsports/steering_wheel_module_27"],
  ["UMN 0->1 Hackathon", { TypeScript: 88.9, CSS: 6.4, PLpgSQL: 2.9, JavaScript: 1.8 }, "https://github.com/caleb-fynewever/wego-0-1-Hackathon"],
  ["Medtronic Hackathon", { Python: 90.3, "C++": 9.7 }, "https://github.com/silvercube227/mdthack"],
  ["Portfolio Website", { JavaScript: 74.6, CSS: 16.1, HTML: 9.3 }, "https://calebfynewever.com/"],
  ["Portfolio Website Games", { JavaScript: 74.6, CSS: 16.1, HTML: 9.3 }, "https://calebfynewever.com/games"],
  ["AprilTag Detection using OpenCV", { Python: 100 }, "https://github.com/caleb-fynewever/aprilTagOnRaspi"],
  ["LED Controller", { "C++": 84.6, C: 15.4 }, "https://github.com/frc2052/CicadaLEDS"],
  ["FRC 2026 Rebuilt", { Java: 100 }, "https://github.com/frc2052/2026-Rebuilt"],
  ["FRC 2025 Reefscape", { Java: 100 }, "https://github.com/frc2052/2025-Reefscape"],
  ["FRC 2024 Crescendo", { Java: 95.6, Python: 3, "C++": 1.2, C: 0.2 }, "https://github.com/frc2052/2024-Crescendo"],
  ["FRC 2023 Charged Up", { Java: 98.6, "C++": 1.2, C: 0.2 }, "https://github.com/frc2052/2023-ChargedUp"],
];

function Projects() {
  return <div className="projects-section">{projects.map(([projectTitle, languages, expandedContent]) =>
    <ProjectTile key={projectTitle} projectTitle={projectTitle} languages={languages} expandedContent={expandedContent} />)}
  </div>;
}

export default Projects;
