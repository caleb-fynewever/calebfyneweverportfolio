import "./Photos.css";
import ContentTile from "../components/contentTile/ContentTile";
import testPicture from "../assets/photos/test.jpg";
import abstactCollagePhoto from "../assets/photos/AbstractCollage-CF.png";

function Projects() {
  return (
    <>
      <div id="photos" className="photos-section">
        <ContentTile title="Photography">
          <ul>
            <li>My photos</li>
          </ul>
        </ContentTile>
      </div>
      <a href={testPicture} target="_blank" rel="noreferrer">
        <img src={testPicture} alt="Logo" />
      </a>
      <a href={abstactCollagePhoto} target="_blank" rel="noreferrer">
        <img src={abstactCollagePhoto} alt="Logo" />
      </a>
    </>
  );
}

export default Projects;
