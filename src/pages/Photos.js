import "./Photos.css";
import ContentTile from "../components/tiles/contentTile/ContentTile";
import fastShutter from "../assets/photos/FastShutterSpeed.jpg";
import slowShutter from "../assets/photos/SlowShutterSpeed.png";
import panning from "../assets/photos/Panning.png";
import wordProject from "../assets/photos/FinalWordProject.jpg";
import abstactCollagePhoto from "../assets/photos/AbstractCollage-CF.png";
import letterProjectPhoto from "../assets/photos/LetterProject-CF.jpg";
import cubism from "../assets/photos/Cubism-CF.jpg";

function Projects() {
  return (
    <>
      <ContentTile title="Photography">
        <ul>
          <li>My photos </li>
          <li>Click to enlarge </li>
        </ul>
      </ContentTile>
      <div id="photos" className="photos-section">
        <ContentTile title="Fast Shutter">
          <a href={fastShutter} target="_blank" rel="noreferrer">
            <img src={fastShutter} alt="Fast Shutter" />
          </a>
        </ContentTile>

        <ContentTile title="Slow Shutter">
          <a href={slowShutter} target="_blank" rel="noreferrer">
            <img src={slowShutter} alt="Slow Shutter" />
          </a>
        </ContentTile>

        <ContentTile title="Panning">
          <a href={panning} target="_blank" rel="noreferrer">
            <img src={panning} alt="Panning" />
          </a>
        </ContentTile>

        <ContentTile title="Word Wrap">
          <a href={wordProject} target="_blank" rel="noreferrer">
            <img src={wordProject} alt="Word Wrap" />
          </a>
        </ContentTile>

        <ContentTile title="Abstract Collage">
          <a href={abstactCollagePhoto} target="_blank" rel="noreferrer">
            <img src={abstactCollagePhoto} alt="Abstract Collage" />
          </a>
        </ContentTile>

        <ContentTile title="Letter Project">
          <a href={letterProjectPhoto} target="_blank" rel="noreferrer">
            <img src={letterProjectPhoto} alt="Abstract Collage" />
          </a>
        </ContentTile>

        <ContentTile title="Cubism Project">
          <a href={cubism} target="_blank" rel="noreferrer">
            <img src={cubism} alt="Cubism" />
          </a>
        </ContentTile>
      </div>
    </>
  );
}

export default Projects;
