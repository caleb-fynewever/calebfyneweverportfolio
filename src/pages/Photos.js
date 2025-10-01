import "./Photos.css";
import ContentTile from "../components/contentTile/ContentTile";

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
    </>
  );
}

export default Projects;
