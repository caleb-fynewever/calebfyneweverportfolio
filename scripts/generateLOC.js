const fs = require("fs");
const { execSync } = require("child_process");
const path = require("path");

const username = "Caleb Fynewever"; // Your git author name (exactly as in commits)
const repos = [
  "2025-Reefscape",
  "2024-Crescendo",
  "2023-ChargedUp",
  "CKCSRSI",
  "FRCNeoSwerve",
]; // Folders or remote URLs

let totalAdditions = 0;

repos.forEach((repo) => {
  const isRemote = repo.startsWith("https://");
  const folder = isRemote ? path.basename(repo, ".git") : repo;

  if (isRemote && !fs.existsSync(folder)) {
    console.log(`Cloning ${repo}...`);
    execSync(`git clone ${repo}`, { stdio: "inherit" });
  }

  try {
    const log = execSync(
      `cd ${folder} && git log --author="${username}" --pretty=tformat: --numstat`,
      { encoding: "utf-8" }
    );

    const additions = log
      .split("\n")
      .map((line) => parseInt(line.split("\t")[0]))
      .filter((n) => !isNaN(n))
      .reduce((sum, n) => sum + n, 0);

    console.log(`+${additions} lines in ${folder}`);
    totalAdditions += additions;
  } catch (e) {
    console.error(`Error in ${folder}: ${e.message}`);
  }
});

const output = { linesOfCode: totalAdditions };
fs.writeFileSync("public/loc.json", JSON.stringify(output, null, 2));
console.log(`✅ Total LOC: ${totalAdditions}`);
