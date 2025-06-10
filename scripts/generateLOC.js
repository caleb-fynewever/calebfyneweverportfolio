const { execSync } = require("child_process");
const fs = require("fs");

const repos = ["2024-Crescendo", "2025-Reefscape"]; // Replace with your actual repo folder names
const username = "Caleb Fynewever"; // Use your Git commit name (check with `git log`)

let totalLOC = 0;

repos.forEach((repo) => {
  try {
    const output = execSync(
      `cd ${repo} && gitfame --format csv --include "${username}"`,
      {
        encoding: "utf-8",
      }
    );
    const lines = output.split("\n")[1]?.split(",")[1]; // 2nd row, 2nd col = LOC
    totalLOC += parseInt(lines || 0);
  } catch (err) {
    console.error(`Error in ${repo}:`, err.message);
  }
});

fs.writeFileSync(
  "public/loc.json",
  JSON.stringify({ linesOfCode: totalLOC }, null, 2)
);
console.log(`Total lines of code: ${totalLOC}`);
