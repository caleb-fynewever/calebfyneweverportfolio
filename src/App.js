import "./App.css";
import { Routes } from "react-router-dom";
import { Route } from "react-router-dom";
import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import Home from "./pages/Home.js";
import Projects from "./pages/Projects.js";
import Photos from "./pages/Photos.js";
import Valentine from "./pages/Valentine.js";
import { HashRouter } from "react-router-dom";

function App() {
  return (
    <HashRouter>
      <NavBarWrapper />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/photos" element={<Photos />} />
        <Route path="*" element={<div>404 Not Found</div>} />
        <Route path="/valentine" element={<Valentine />} />
      </Routes>
    </HashRouter>
  );
}

function NavBarWrapper() { // hides navbar on valentine page because i don't want it there
  const location = useLocation();
  
  if (location.pathname === '/Valentine') {
    return null;
  }
  
  return (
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
      </ul>
    </nav>
  );
}

export default App;