import { useEffect, useState } from "react";

function LinesOfCodeCounter() {
  const [loc, setLoc] = useState(null);

  useEffect(() => {
    fetch("/loc.json")
      .then((res) => res.json())
      .then((data) => setLoc(data.linesOfCode))
      .catch((err) => console.error("Failed to load LOC data:", err));
  }, []);

  return (
    <div className="text-center mt-4 text-lg">
      {loc !== null ? (
        <p>
          I’ve written <strong>{loc.toLocaleString()}</strong> lines of code
          across my GitHub projects.
        </p>
      ) : (
        <p>Loading line count...</p>
      )}
    </div>
  );
}

export default LinesOfCodeCounter;
