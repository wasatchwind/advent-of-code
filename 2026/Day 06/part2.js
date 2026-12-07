"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 6 Part 2 answer: 34,50

  const instructions = puzzleInput.trim().split("\n");
  const grid = new Map(); // Adjacency list to represent the grid: maps each light ID (key) to a Set of connected light IDs (value)

  // Helper function to register a one-way connection without duplicate entries
  const addConnection = (a, b) => {
    if (!grid.has(a)) grid.set(a, new Set());
    grid.get(a).add(b);
  };

  // Parse each line and build an undirected (two-way) grid
  for (const instruction of instructions) {
    // Split lines into a node and neighbors (neighborsStr)
    const [node, neighborsStr] = instruction.trim().split('-');

    for (const neighbor of neighborsStr.split(',')) {
      // Add connections in both directions since links are bidirectional
      addConnection(node, neighbor);
      addConnection(neighbor, node);
    }
  }

  // Define target ID and anchor coordinates for Part 2
  const targetId = "2026";
  const anchors = [
    { id: "1", r: 47, c: 30 },
    { id: "2", r: 29, c: 59 },
    { id: "3", r: 56, c: 35 },
  ];

  // First Build an arbitrary initial 2D layout starting from any corner
  const coords = new Map(); // Maps node ID -> [row, col]
  const placed = new Set(); // Tracks placed node IDs

  // Start at any corner and move along the top edge until the next corner
  const corner = [...grid.keys()].find(id => grid.get(id).size === 2);
  let curr = corner;
  let col = 0;
  let targetCoords;

  while (curr) {
    coords.set(curr, [0, col]);
    placed.add(curr);

    if (col > 0 && grid.get(curr).size === 2) break; // Stop at second corner at the end of row 0

    // Move to the next unplaced edge/corner neighbor
    curr = [...grid.get(curr)].find(n => !placed.has(n) && grid.get(n).size <= 3);
    col++;
  }

  // Fill each subsequent row using the node directly above it
  const width = col + 1;
  const height = grid.size / width;

  for (let r = 1; r < height; r++) {
    for (let c = 0; c < width; c++) {
      // Find the ID of the node directly above [r, c]
      const aboveId = [...coords.entries()].find(([, [nr, nc]]) => nr === r - 1 && nc === c)[0];

      // Its only remaining unplaced neighbor is guaranteed to be directly below it
      const belowId = [...grid.get(aboveId)].find(n => !placed.has(n));

      coords.set(belowId, [r, c]);
      placed.add(belowId);
    }
  }

  // After building 2D layout, test all possible rotations & flips to find the one that aligns all anchors
  const transforms = [
    ([r, c]) => [r, c],
    ([r, c]) => [c, -r],
    ([r, c]) => [-r, -c],
    ([r, c]) => [-c, r],
    ([r, c]) => [r, -c],
    ([r, c]) => [-r, c],
    ([r, c]) => [c, r],
    ([r, c]) => [-c, -r],
  ];

  for (const transform of transforms) {
    // Calculate the offset needed so anchors[0] lands on its exact target [r, c]
    const [tr0, tc0] = transform(coords.get(anchors[0].id));
    const rowOffset = anchors[0].r - tr0;
    const colOffset = anchors[0].c - tc0;

    // Verify if all other anchors also land on their exact targets
    const isMatch = anchors.every(({ id, r, c }) => {
      const [tr, tc] = transform(coords.get(id));
      return tr + rowOffset === r && tc + colOffset === c;
    });

    if (isMatch) { // Answer found
      const [targetR, targetC] = transform(coords.get(targetId));
      targetCoords = `${targetR + rowOffset},${targetC + colOffset}`;
      break;
    }
  }

  document.getElementById("answer").innerText = targetCoords;
  console.log("Target ID 2026 has coordinates:", targetCoords);
});
