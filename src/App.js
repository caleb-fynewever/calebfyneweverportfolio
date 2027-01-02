import "./App.css";
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Home from "./pages/Home";
import Games from "./pages/Games";
import Legal from "./pages/Legal";

function App() {
  return <BrowserRouter><NavBar /><Routes><Route path="/" element={<Home />} /><Route path="/games" element={<Games />} /><Route path="/privacy-policy" element={<Legal type="privacy" />} /><Route path="/terms-of-service" element={<Legal type="terms" />} /><Route path="*" element={<Home />} /></Routes></BrowserRouter>;
}

function NavBar() {
  const location = useLocation();
  const navigate = useNavigate();
  if (location.pathname.replace(/\/$/, "") === "/games") return null;
  function scrollToSection(id) {
    if (location.pathname !== "/") {
      navigate("/");
      window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 50);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }
  return <header className="site-header">
    <button className="wordmark" onClick={() => scrollToSection("top")} aria-label="Back to top">CF</button>
    <nav className="site-nav" aria-label="Main navigation">
      <button onClick={() => scrollToSection("projects")}>Projects</button>
      <button onClick={() => scrollToSection("career")}>Career</button>
      <Link to="/games">Games</Link>
    </nav>
  </header>;
}

export default App;
