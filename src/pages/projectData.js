// Add entries anywhere. Use YYYY-MM for dates and featured: true for a star.
const projects = [
  {
    projectTitle: "FRCKrawler .NET MAUI Rewrite",
    description: "Learned a bit about .NET and the MAUI framework while rewriting FRCKrawler, a tool for scouting at FRC competitions. Not fully completed, but still a fun project!",
    date: "2024-08",
    languages: { "C++": 100 },
    externalLink: "https://github.com/caleb-fynewever/FRCKrawler"
  },
  {
    projectTitle: "Portfolio Website Games",
    description: "Daily browser puzzles with a fresh challenge each day, timed runs, and a shared leaderboard.",
    linkLabel: "Play games",
    date: "2026-12",
    languages: { JavaScript: 74.6, CSS: 16.1, HTML: 9.3 },
    externalLink: "https://calebfynewever.com/games",
  },
  {
    projectTitle: "Gopher Motorsports",
    description: "A steering wheel module for the Formula SAE team. The board and its C firmware read the driver's buttons and dials, and communicates that info over the CAN bus.",
    date: "2026-11",
    featured: true,
    languages: { C: 96.5, Other: 3.5 },
    externalLink: "https://github.com/gopher-motorsports/steering_wheel_module_27",
  },
  {
    projectTitle: "WeGo - UMN 0→1 Hackathon",
    description: "A campus map where students can team up for quests. WeGo supports multiple squads and verifies student email addresses. Now renamed to CoQuest, living on at coquestapp.com",
    date: "2026-09",
    languages: { TypeScript: 88.9, CSS: 6.4, PLpgSQL: 2.9, JavaScript: 1.8 },
    externalLink: "https://github.com/caleb-fynewever/wego-0-1-Hackathon",
  },
  {
    projectTitle: "Medtronic Hackathon",
    description: "Compare constant and adaptive deep brain stimulation in a simulator. A Bluetooth link sends the simulated pulses to an Arduino for a hardware demo.",
    date: "2026-07",
    featured: true,
    languages: { Python: 90.3, "C++": 9.7 },
    externalLink: "https://github.com/silvercube227/mdthack",
  },
  {
    projectTitle: "FRC 2026 - Rebuilt",
    description: "Team 2052's robot coordinates a rotating turret, adjustable hood, and shooter to aim and feed game pieces into the hub.",
    date: "2026-01",
    languages: { Java: 100 },
    externalLink: "https://github.com/frc2052/2026-Rebuilt",
  },
  {
    projectTitle: "Portfolio Website",
    description: "The React site you're exploring. A single collection of project entries powers the interactive timeline and carousel.",
    linkLabel: "Visit site",
    date: "2025-06",
    languages: { JavaScript: 74.6, CSS: 16.1, HTML: 9.3 },
    externalLink: "https://calebfynewever.com/",
  },
  {
    projectTitle: "FRC 2025 - Reefscape",
    description: "Mayfly coordinates its intake, arm, and drivetrain to place game pieces. The robot won the North Star Regional and Minnesota state championship.",
    date: "2025-01",
    languages: { Java: 100 },
    externalLink: "https://github.com/frc2052/2025-Reefscape",
  },
  {
    projectTitle: "FRC 2024 - Crescendo",
    description: "Scarab uses four cameras to locate itself on the field. Its software filters out ambiguous tag readings before updating the robot's position.",
    date: "2024-01",
    languages: { Java: 95.6, Python: 3, "C++": 1.2, C: 0.2 },
    externalLink: "https://github.com/frc2052/2024-Crescendo",
  },
  {
    projectTitle: "AprilTag Detection with OpenCV",
    description: "A Raspberry Pi uses OpenCV and a calibrated camera to find AprilTags. It sends each tag's 3D position and orientation to the robot over NetworkTables.",
    date: "2023-10",
    featured: true,
    languages: { Python: 100 },
    externalLink: "https://github.com/caleb-fynewever/aprilTagOnRaspi",
  },
  {
    projectTitle: "LED Controller",
    description: "C++ firmware for an ESP32 that runs programmable LED patterns, including a pulsing light effect.",
    date: "2023-06",
    languages: { "C++": 84.6, C: 15.4 },
    externalLink: "https://github.com/caleb-fynewever/CicadaLEDS",
  },
  {
    projectTitle: "FRC 2023 - Charged Up",
    description: "Autonomous routines for Team 2052's robot combine driving, scoring, and picking up game pieces before the drivers take control.",
    date: "2023-01",
    languages: { Java: 98.6, "C++": 1.2, C: 0.2 },
    externalLink: "https://github.com/frc2052/2023-ChargedUp",
  },
];

export default projects;
