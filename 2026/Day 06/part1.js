"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 6 Part 1 answer: 700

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

  // Track the node with the smallest worst-case distance (eccentricity) to all other nodes
  let centerNode = null;
  let minMaxDist = Infinity;

  // Run a Breadth-First Search (BFS) from every light to measure how far it is from the farthest light
  for (const startNode of grid.keys()) {
    const visited = new Set([startNode]); // Prevents revisiting nodes and getting stuck in loops
    let queue = [startNode];              // Holds all nodes at the current step distance
    let maxDist = -1;                     // Counts how many layers/steps it takes to reach the farthest node

    while (queue.length > 0) {
      const nextQueue = [];
      maxDist++; // Increment distance for each outward layer of neighbors

      // Explore all nodes at the current distance
      for (const curr of queue) {
        for (const neighbor of grid.get(curr)) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            nextQueue.push(neighbor); // Queue unvisited neighbors for the next distance layer
          }
        }
      }

      queue = nextQueue; // Move to the next layer outward
    }

    // The middle light has the lowest maximum distance to the corners/edges of the grid
    if (maxDist < minMaxDist) {
      minMaxDist = maxDist;
      centerNode = startNode;
    }
  }

  document.getElementById("answer").innerText = centerNode;
  console.log("The ID of the light exactly in the middle is:", centerNode);
});
