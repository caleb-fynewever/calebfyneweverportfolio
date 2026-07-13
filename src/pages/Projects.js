import "./Projects.css";
import ContentTile from "../components/tiles/contentTile/ContentTile";
import ProjectTile from "../components/tiles/projectTile/ProjectTile";
import LinesOfCodeCounter from "../LinesOfCodeCounter";

function Projects() {
  return (
    <>
      <div id="projects" className="projects-section">
        <ContentTile title="Projects">
          <ul>
            <li>Portfolio Website</li>
            <li>AprilTag Computer Vision</li>
            <li>FRC 2052 Robot Code</li>
          </ul>
        </ContentTile>

        <ContentTile title="Lines of Code Written">
          <p>
            <LinesOfCodeCounter />
          </p>
        </ContentTile>

        <ProjectTile
          projectTitle="Portfolio Website"
          languages={{ JavaScript: 59.3, CSS: 24, HTML: 16.7 }}
          link={"https://calebfynewever.com/"}
        />

        <ProjectTile
          projectTitle="FRC 2026 Rebuilt"
          languages={{ Java: 100 }}
          link={"https://github.com/frc2052/2026-Rebuilt"}
        />

        <ProjectTile
          projectTitle="FRC 2025 Reefscape"
          languages={{ Java: 100 }}
          link={"https://github.com/frc2052/2025-Reefscape"}
        />

        <ProjectTile
          projectTitle="CKCSRSI"
          languages={{ "C++": 67.2, C: 32.8 }}
          link={"https://github.com/caleb-fynewever/CKCSRSI"}
        />

        <ProjectTile
          projectTitle="FRC 2024 Crescendo"
          languages={{ Java: 95.6, Python: 3, "C++": 1.2, C: 0.2 }}
          link={"https://github.com/frc2052/2024-Crescendo"}
        />

        <ProjectTile
          projectTitle="AprilTag Detection using OpenCV"
          languages={{ Python: 100 }}
          link={"https://github.com/caleb-fynewever/aprilTagOnRaspi"}
        />

        <ProjectTile
          projectTitle="FRC 2023 Charged Up"
          languages={{ Java: 98.6, "C++": 1.2, C: 0.2 }}
          link={"https://github.com/frc2052/2023-ChargedUp"}
        />

        <ProjectTile
          projectTitle="LED Controller"
          languages={{ "C++": 84.6, C: 15.4 }}
          link={"https://github.com/caleb-fynewever/CicadaLEDS"}
        />
      </div>
    </>
  );
}

export default Projects;
