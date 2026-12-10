"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 10 Part 2 answer: 735112300

  const regions = puzzleInput.trim().split(/\n\s*\n/);
  let totalProduct = 1; // Initialize to 1 for multiplication

  const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  // Checks if (r, c) is inside the grid and not a wall or empty space
  const isWalkable = (grid, r, c) =>
    r >= 0 && r < grid.length &&
    c >= 0 && c < grid[0].length &&
    grid[r][c] !== "#" &&
    grid[r][c] !== " ";

  for (const area of regions) {
    const grid = area.split("\n").filter(line => line.trim().length > 0);
    const starts = [];
    const ends = [];

    // Scan every cell in the section once to collect all start ("@"") and end ("S") tiles
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === "@") starts.push([r, c]);
        if (grid[r][c] === "S") ends.push([r, c]);
      }
    }

    // Precompute exact distance from every walkable tile to its nearest "S"
    const distToEnd = computeDistancesToEnds(grid, ends);

    // Solve all robot paths in a section simultaneously and multiply into the running total
    totalProduct *= solveSection(grid, starts, distToEnd);
  }

  // Reverse Breadth-First Search (BFS) from all "S" tiles to get exact shortest distance for every cell
  function computeDistancesToEnds(grid, ends) {
    const dist = Array.from({ length: grid.length }, () => Array(grid[0].length).fill(Infinity));
    const queue = [];

    for (const [r, c] of ends) {
      dist[r][c] = 0;
      queue.push([r, c]);
    }

    let head = 0;
    while (head < queue.length) {
      const [r, c] = queue[head++];

      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;

        if (isWalkable(grid, nr, nc) && dist[nr][nc] === Infinity) {
          dist[nr][nc] = dist[r][c] + 1;
          queue.push([nr, nc]);
        }
      }
    }

    return dist;
  }

  // A* solver: uses max remaining distance to "S" as an admissible heuristic
  function solveSection(grid, starts, distToEnd) {
    const cols = grid[0].length;

    // Pack all robot coordinates into a single BigInt key (16 bits per walker).
    // Converting each [r, c] pair to a 1D index (r * cols + c) and bit-shifting
    // gives a fast, collision-free Map key without allocating strings.
    const encodeState = (positions) => {
      let key = 0n;
      for (const [r, c] of positions) {
        key = (key << 16n) | BigInt(r * cols + c);
      }
      return key;
    };

    // Admissible heuristic: the slowest robot still needs at least max(distToEnd) moves
    const getHeuristic = (positions) =>
      Math.max(...positions.map(([r, c]) => distToEnd[r][c]));

    // Bucket queue indexed by f = g + h (total estimated cost).
    // Because every move costs 1, indexing arrays by f gives O(1) priority queue
    // operations without needing a binary heap or sorting.
    const buckets = [];
    const pushBucket = (f, positions, g) => {
      if (!buckets[f]) buckets[f] = [];
      buckets[f].push([positions, g]);
    };

    const bestG = new Map([[encodeState(starts), 0]]);
    pushBucket(getHeuristic(starts), starts, 0);

    // Process states in increasing order of estimated total moves (f)
    for (let f = 0; f < buckets.length; f++) {
      const bucket = buckets[f];
      if (!bucket) continue;

      while (bucket.length > 0) {
        const [positions, g] = bucket.pop();

        // Goal check: every robot must be standing on an "S" tile at the same time
        if (positions.every(([r, c]) => grid[r][c] === "S")) {
          return g;
        }

        // Skip outdated states if a shorter path to this exact configuration was already found
        if (g > bestG.get(encodeState(positions))) continue;

        // Try moving all robots simultaneously in each direction
        for (const [dr, dc] of DIRS) {
          const nextPositions = positions.map(([r, c]) => {
            const nr = r + dr;
            const nc = c + dc;
            return isWalkable(grid, nr, nc) ? [nr, nc] : [r, c];
          });

          const nextG = g + 1;
          const nextKey = encodeState(nextPositions);

          if (nextG < (bestG.get(nextKey) ?? Infinity)) {
            bestG.set(nextKey, nextG);
            pushBucket(nextG + getHeuristic(nextPositions), nextPositions, nextG);
          }
        }
      }
    }

    return 0;
  }

  document.getElementById("answer").innerText = totalProduct;
  console.log("Product of all path totals of each region:", totalProduct);
});
