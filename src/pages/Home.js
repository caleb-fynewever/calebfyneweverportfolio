import "./Home.css";
import { ArrowDown, ArrowUpRight, Github, Mail } from "lucide-react";
import { FaLinkedin } from 'react-icons/fa';
import { Link } from "react-router-dom";
import Projects from "./Projects";
import Career from "./Career";


function Home() {
  return <main>
    <section id="top" className="hero section-shell">
      <p className="eyebrow"></p>
      <div className="hero-content">
        <h1>Caleb<br /><em>Fynewever</em></h1>
        <div className="hero-intro">
          <p>hi i'm caleb, welcome to my portfolio!</p>
          <div className="hero-links">
            <a href="mailto:caleb.fynewever@gmail.com"><Mail size={16} /> get in touch</a>
            <a href="https://github.com/caleb-fynewever" target="_blank" rel="noreferrer"><Github size={16} /> github</a>
            <a href="https://linkedin.com/in/calebfynewever" target="_blank" rel="noreferrer"><FaLinkedin size={16} /> linkedin</a>
          </div>
        </div>
      </div>
      <button className="scroll-cue" onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })}><ArrowDown size={17} /> scroll</button>
    </section>
    <section id="projects" className="work-section section-shell">
      <div className="section-heading">
        <div>
          <h2>things i've worked on</h2>
        </div>
      </div>
      <Projects />
    </section>
    <section id="career" className="career-section section-shell">
      <div className="section-heading">
        <div>
          <h2>career</h2>
        </div>
      </div>
      <Career />
    </section>
    <footer className="site-footer section-shell">
      <p>built by caleb fynewever</p>
      <div className="site-footer-links">
        <Link to="/privacy-policy">privacy policy</Link>
        <Link to="/terms-of-service">terms of service</Link>
        <a href="mailto:caleb.fynewever@gmail.com">say hello <ArrowUpRight size={16} /></a>
      </div>
    </footer>
  </main>;
}
export default Home;
