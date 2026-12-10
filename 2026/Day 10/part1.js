"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 10 Part 1 answer: 38849740800

  const regions = puzzleInput.trim().split(/\n\s*\n/);
  let totalProduct = 1; // Initialize to 1 for multiplication

  regions.forEach((area, areaIndex) => {
    const grid = area.split("\n").filter(line => line.trim().length > 0);
    let sectionSteps = 0;

    // Scan every cell in the section to locate each area's starting coordinates ("@").
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === "@") {
          sectionSteps += solveSingleStart(grid, r, c);
        }
      }
    }

    totalProduct *= sectionSteps; // Multiply each section's sum into the running product
  });

  // Uses Breadth-First Search (BFS) to find the fewest orthogonal moves from "@" to "S".
  // BFS explores outward one step at a time, guaranteeing the first hit of "S" is the shortest path.
  function solveSingleStart(grid, startRow, startCol) {
    const rows = grid.length;
    const cols = grid[0].length;

    // Orthogonal movement deltas: [rowChange, colChange, directionLabel]
    const directions = [
      [-1, 0, "U"],
      [1, 0, "D"],
      [0, -1, "L"],
      [0, 1, "R"]
    ];

    // Queue tracks paths to explore as [currentRow, currentCol, stepsTaken]
    const queue = [[startRow, startCol, 0]];

    // Track visited coordinates as "row,col" strings to prevent infinite loops and redundant work
    const visited = new Set([`${startRow},${startCol}`]);

    // Index pointer to read from the front of the queue in O(1) time (avoids slow array.shift())
    let head = 0;

    while (head < queue.length) {
      const [r, c, steps] = queue[head++];

      // Target reached: return the step count immediately
      if (grid[r][c] === 'S') {
        return steps;
      }

      // Check all 4 neighboring tiles
      for (const [dr, dc] of directions) {
        const nr = r + dr;
        const nc = c + dc;
        const key = `${nr},${nc}`;

        // Ensure neighbor is inside grid bounds, not a wall/empty space, and hasn't been visited yet
        if (
          nr >= 0 && nr < rows &&
          nc >= 0 && nc < cols &&
          grid[nr][nc] !== "#" &&
          grid[nr][nc] !== " " &&
          !visited.has(key)
        ) {
          visited.add(key); // Mark visited immediately when queued so no other branch queues it twice
          queue.push([nr, nc, steps + 1]);
        }
      }
    }

    return 0; // Fallback if no path exists between '@' and 'S'
  }

  document.getElementById("answer").innerText = totalProduct;
  console.log("Product of all path totals of each region:", totalProduct);
});
