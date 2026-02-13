import "./App.css";
import { Routes } from "react-router-dom";
import { Route } from "react-router-dom";
import { Link } from "react-router-dom";
import Home from "./pages/Home.js";
import Projects from "./pages/Projects.js";
import Photos from "./pages/Photos.js";
import Valentine from "./pages/valentinepage.js";
import CalcTrainer from "./pages/CalcTrainer.jsx";
import { HashRouter } from "react-router-dom";

function App() {
  return (
    <HashRouter>
      <nav className="navBar">
        <ul className="nav-links">
          <Link className={"link-styles"} to="/">
            Home
          </Link>
          <Link className={"link-styles"} to="/projects">
            Programming Projects
          </Link>
          <Link className={"link-styles"} to="/photos">
            Photography
          </Link>
          <Link className="link-styles" to="/calc-trainer">
            Calc BC Trainer
          </Link>
        </ul>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/photos" element={<Photos />} />
        <Route path="/calc-trainer" element={<CalcTrainer />} />
        <Route path="*" element={<div>404 Not Found</div>} />
        <Route path="/valentine" element={<Valentine />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
