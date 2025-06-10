import "./App.css";
import LinesOfCodeCounter from "./LinesOfCodeCounter";
import ContentTile from "./components/contentTile/ContentTile";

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
      </header>
    </div>
  );
}

export default App;
