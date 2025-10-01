import "./Home.css";
import ContentTile from "../components/contentTile/ContentTile";

function Home() {
  return (
    <>
      <div id="home" className="home-section">
        <ContentTile title="About Me">
          <p>
            Hi! I'm Caleb Fynewever, a high school student and software
            developer. I love programming, robotics, and computer vision.
            Currently, I am the lead programmer for my school's FIRST Robotics
            Competition team, FRC 2052.
          </p>
        </ContentTile>
      </div>
    </>
  );
}

export default Home;
