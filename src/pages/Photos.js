import "./Photos.css";
import ContentTile from "../components/tiles/contentTile/ContentTile";
import testPicture from "../assets/photos/test.jpg";
import abstactCollagePhoto from "../assets/photos/AbstractCollage-CF.png";

function Projects() {
  return (
    <>
      <ContentTile title="Photography">
        <ul>
          <li>My photos</li>
        </ul>
      </ContentTile>
      <div id="photos" className="photos-section">
        <ContentTile title="Water">
          <a href={testPicture} target="_blank" rel="noreferrer">
            <img src={testPicture} alt="Water" />
          </a>
        </ContentTile>

        <ContentTile title="Abstract Collage">
          <a href={abstactCollagePhoto} target="_blank" rel="noreferrer">
            <img src={abstactCollagePhoto} alt="Abstract Collage" />
          </a>
        </ContentTile>
      </div>
    </>
  );
}

export default Projects;
