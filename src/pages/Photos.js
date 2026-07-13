import "./Photos.css";
import ContentTile from "../components/tiles/contentTile/ContentTile";
import fastShutter from "../assets/photos/FastShutterSpeed.jpg";
import slowShutter from "../assets/photos/SlowShutterSpeed.png";
import panning from "../assets/photos/Panning.png";
import wordProject from "../assets/photos/FinalWordProject.jpg";
import abstractCollagePhoto from "../assets/photos/AbstractCollage-CF.png";
import letterProjectPhoto from "../assets/photos/LetterProject-CF.jpg";
import cubism from "../assets/photos/Cubism-CF.jpg";
import stationsBears from "../assets/photos/Stations-Bears.jpg";
import stationsLIght from "../assets/photos/Stations-Light.jpg";
import stationsSuperman from "../assets/photos/Stations-Superman.jpg";
import stationsWarp from "../assets/photos/Stations-Warp.jpg";
import stationsWater from "../assets/photos/Stations-Water.jpg";
import sizeAndProportionClamp from "../assets/photos/SizeAndProportion-Clamp.jpg";
import sizeAndProportionDoorMan from "../assets/photos/SizeAndProportion-DoorMan.jpg";
import albumCoverFront from "../assets/photos/AlbumCoverFront.jpg";
import albumCoverBack from "../assets/photos/AlbumCoverBack.jpg";

function Photos() {
  return (
    <>
      <ContentTile title="Photography">
        <ul>
          <li>Photos from Digital Photo 1 @ Irondale Highschool </li>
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
          <a href={abstractCollagePhoto} target="_blank" rel="noreferrer">
            <img src={abstractCollagePhoto} alt="Abstract Collage" />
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

        <ContentTile title="Stations Bears">
          <a href={stationsBears} target="_blank" rel="noreferrer">
            <img src={stationsBears} alt="Stations Bears" />
          </a>
        </ContentTile>
        <ContentTile title="Stations Light">
          <a href={stationsLIght} target="_blank" rel="noreferrer">
            <img src={stationsLIght} alt="Stations Light" />
          </a>
        </ContentTile>
        <ContentTile title="Stations Superman">
          <a href={stationsSuperman} target="_blank" rel="noreferrer">
            <img src={stationsSuperman} alt="Stations Superman" />
          </a>
        </ContentTile>
        <ContentTile title="Stations Warp">
          <a href={stationsWarp} target="_blank" rel="noreferrer">
            <img src={stationsWarp} alt="Stations Warp" />
          </a>
        </ContentTile>
        <ContentTile title="Stations Water">
          <a href={stationsWater} target="_blank" rel="noreferrer">
            <img src={stationsWater} alt="Stations Water" />
          </a>
        </ContentTile>

        <ContentTile title="Size and Proportion Clamp">
          <a href={sizeAndProportionClamp} target="_blank" rel="noreferrer">
            <img
              src={sizeAndProportionClamp}
              alt="Size and Proportion Clamp"
            />
          </a>
        </ContentTile>

        <ContentTile title="Size and Proportion Doorman">
          <a href={sizeAndProportionDoorMan} target="_blank" rel="noreferrer">
            <img
              src={sizeAndProportionDoorMan}
              alt="Size and Proportion Doorman"
            />
          </a>
        </ContentTile>

        <ContentTile title="Album Cover">
          <a href={albumCoverFront} target="_blank" rel="noreferrer">
            <img src={albumCoverFront} alt="Album Cover Front" />
          </a>
          <a href={albumCoverBack} target="_blank" rel="noreferrer">
            <img src={albumCoverBack} alt="Album Cover Back" />
          </a>
        </ContentTile>
      </div>
    </>
  );
}

export default Photos;
