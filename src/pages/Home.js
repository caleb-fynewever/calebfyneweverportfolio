import "./Home.css";
import ContentTile from "../components/tiles/contentTile/ContentTile";

function Home() {
  return (
    <>
      <div id="home" className="home-section">
        <ContentTile title="About Me">
          <p>Hi! I'm Caleb Fynewever.</p>
        </ContentTile>
      </div>
    </>
  );
}

export default Home;
