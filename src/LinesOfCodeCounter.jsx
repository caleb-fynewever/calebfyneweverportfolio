import { useEffect, useState } from "react";

function LinesOfCodeCounter() {
  const [loc, setLoc] = useState(null);

  useEffect(() => {
    fetch("/loc.json")
      .then((res) => res.json())
      .then((data) => setLoc(data.linesOfCode));
  }, []);

  return (
    <p>
      {loc !== null
        ? `I've written ${loc.toLocaleString()} lines of code!`
        : "Loading..."}
    </p>
  );
}

export default LinesOfCodeCounter;
