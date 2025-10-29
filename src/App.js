import "./App.css";
import { BrowserRouter } from "react-router-dom";
import { Routes } from "react-router-dom";
import { Route } from "react-router-dom";
import { Link } from "react-router-dom";
import Home from "./pages/Home.js";
import Projects from "./pages/Projects.js";
import Photos from "./pages/Photos.js";

function App() {
  return (
    <BrowserRouter>
      <nav className="navBar">
        <ul className="nav-links">
          <Link className={"link-styles"} to="/">
            Home
          </Link>
          <Link className={"link-styles"} to="/projects">
            Programming Projects
          </Link>
          <Link className={"link-styles"} to="/photos">
            Phototography
          </Link>
        </ul>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/photos" element={<Photos />} />
        {/* Optional: Add a 404 Not Found page */}
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
