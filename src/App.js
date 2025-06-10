import logo from "./logo.svg";
import "./App.css";
import LinesOfCodeCounter from "./LinesOfCodeCounter";

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>
          Edit <code>src/App.js</code> and save to reload.
        </p>
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Learn React
        </a>
        <img
          src="https://github-readme-stats.vercel.app/api?username=caleb-fynewever&show_icons=true"
          alt="GitHub stats"
        />

        <LinesOfCodeCounter />
      </header>
    </div>
  );
}

export default App;
