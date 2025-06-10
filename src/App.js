import "./App.css";
import LinesOfCodeCounter from "./LinesOfCodeCounter";
import ContentTile from "./components/contentTile/ContentTile";
import ProjectTile from "./components/projectTile/ProjectTile";

function App() {
  return (
    <div
      className="App"
      style={{
        justifyContent: "center",
      }}
    >
      <header className="App-header">
        <ContentTile title="Lines of Code">
          <p>
            <LinesOfCodeCounter />
          </p>
        </ContentTile>

        <ContentTile title="Projects">
          <ul>
            <li>Portfolio Website</li>
            <li>AprilTag Computer Vision</li>
          </ul>
        </ContentTile>

        <ProjectTile
          projectTitle="Test Project"
          languages={{ JavaScript: 40, HTML: 40, CSS: 20 }}
        />

        <ProjectTile
          projectTitle="Robot Project"
          languages={{ Java: 80, "C++": 20 }}
          link={"https://github.com/frc2052/2025-Reefscape"}
        />
      </header>
    </div>
  );
}

export default App;
