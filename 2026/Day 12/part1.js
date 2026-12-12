"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 12 Part 1 answer: 952603973905150

  // Parse puzzle input into a Map of room objects for any grid size
  function parseInput(raw) {
    const rooms = new Map();
    const blocks = raw.trim().split(/(?=^Room\s+")/m); // Split the text at every line with (Room ")

    for (const block of blocks) {
      const lines = block
        .trim()
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      // Grab the room's character ID from the header (e.g., Room "T": -> "T")
      const headerMatch = lines[0].match(/^Room\s+"(.+)":$/);
      if (!headerMatch) continue;

      const id = headerMatch[1];
      // After the 1 header line, the remaining lines are split equally between
      // the expansion layout grid and the "#" / "." floor map
      const size = (lines.length - 1) / 2;
      const layout = lines.slice(1, 1 + size).map((row) => row.split(""));
      const map = lines.slice(1 + size, 1 + size * 2).map((row) => row.split(""));

      rooms.set(id, { id, size, layout, map });
    }

    return rooms;
  }

  // Every room connects to neighbors strictly through the center of its 4 edges:
  const PORTS = ["T", "B", "L", "R"]; // Top, Bottom, Left, Right


  // Base Case (Level 0) runs a standard Breadth-First Search (BFS) on a room's raw NxN character map
  // to find the shortest step count between every pair of edge openings (T, B, L, R)
  function computeBasePortDistances(map) {
    const N = map.length;
    const mid = Math.floor(N / 2);

    // Exact [row, col] coordinates of the 4 center openings
    const portCoords = {
      T: [0, mid],
      B: [N - 1, mid],
      L: [mid, 0],
      R: [mid, N - 1],
    };

    const result = { T: {}, B: {}, L: {}, R: {} };
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    // Start a BFS from each of the 4 ports to measure distances to the other 3
    for (const startPort of PORTS) {
      const [sr, sc] = portCoords[startPort];
      for (const endPort of PORTS) result[startPort][endPort] = Infinity;

      // If this edge opening is actually a wall "#", it cannot be entered
      if (map[sr][sc] === "#") continue;

      const dist = Array.from({ length: N }, () => Array(N).fill(Infinity));
      dist[sr][sc] = 0n;
      const queue = [[sr, sc]];
      let head = 0;

      while (head < queue.length) {
        const [r, c] = queue[head++];
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (
            nr >= 0 && nr < N &&
            nc >= 0 && nc < N &&
            map[nr][nc] === "." &&
            dist[nr][nc] === Infinity
          ) {
            dist[nr][nc] = dist[r][c] + 1n;
            queue.push([nr, nc]);
          }
        }
      }

      // Save the shortest distances from startPort to all 4 ports
      for (const endPort of PORTS) {
        const [er, ec] = portCoords[endPort];
        result[startPort][endPort] = dist[er][ec];
      }
    }

    return result;
  }

  // Priority Queue (Min-Heap; Dijkstra's algorithm) always pops the state with the lowest BigInt "cost" first.
  class MinHeap {
    constructor() {
      this.data = [];
    }

    // Adds a new item and bubbles it up until parent cost <= child cost
    push(item) {
      this.data.push(item);
      let idx = this.data.length - 1;
      while (idx > 0) {
        const parent = (idx - 1) >> 1;
        if (this.data[parent].cost <= this.data[idx].cost) break;
        [this.data[parent], this.data[idx]] = [this.data[idx], this.data[parent]];
        idx = parent;
      }
    }

    // Removes and returns the lowest-cost item, then re-balances the heap downward
    pop() {
      if (this.data.length === 0) return null;
      const top = this.data[0];
      const bottom = this.data.pop();
      if (this.data.length > 0) {
        this.data[0] = bottom;
        let idx = 0;
        while (true) {
          let smallest = idx;
          const left = (idx << 1) + 1;
          const right = left + 1;
          if (left < this.data.length && this.data[left].cost < this.data[smallest].cost) {
            smallest = left;
          }
          if (right < this.data.length && this.data[right].cost < this.data[smallest].cost) {
            smallest = right;
          }
          if (smallest === idx) break;
          [this.data[smallest], this.data[idx]] = [this.data[idx], this.data[smallest]];
          idx = smallest;
        }
      }
      return top;
    }

    get size() {
      return this.data.length;
    }
  }

  // Main Solver uses bottom-up recursion + memoization so we never build the extremely large map
  // Instead, each expanded room is collapsed into a 4x4 table of port-to-port costs
  function solveShortestPath(rawInput, rootId, expansions) {
    const rooms = parseInput(rawInput);
    // Caches already-computed port distance tables as "roomId:level" -> distanceTable
    const memo = new Map();

    function getPortDistances(roomId, level) {
      const key = `${roomId}:${level}`;
      if (memo.has(key)) return memo.get(key);

      const room = rooms.get(roomId);

      // Base case: level 0 uses the room's actual "#" and "." map
      if (level === 0) {
        const base = computeBasePortDistances(room.map);
        memo.set(key, base);
        return base;
      }

      const N = room.size;
      const mid = Math.floor(N / 2);

      // Recursively get the pre-collapsed port distance tables for all NxN child rooms
      const childDists = Array.from({ length: N }, (_, r) =>
        Array.from({ length: N }, (_, c) => getPortDistances(room.layout[r][c], level - 1))
      );

      // Which child sub-room and port correspond to the 4 outer edges of this macro-room
      const macroStarts = {
        T: { r: 0, c: mid, p: "T" },       // Top-center sub-room's Top port
        B: { r: N - 1, c: mid, p: "B" },   // Bottom-center sub-room's Bottom port
        L: { r: mid, c: 0, p: "L" },       // Middle-left sub-room's Left port
        R: { r: mid, c: N - 1, p: "R" },   // Middle-right sub-room's Right port
      };

      const result = { T: {}, B: {}, L: {}, R: {} };

      // Treat the NxN grid of sub-rooms as a graph where each node is (row, col, port)
      // Run Dijkstra from each of the 4 outer macro-ports to find shortest paths across
      for (const startPort of PORTS) {
        for (const endPort of PORTS) result[startPort][endPort] = Infinity;

        const dist = new Map();
        const pq = new MinHeap();

        const startNode = macroStarts[startPort];
        const startKey = `${startNode.r},${startNode.c},${startNode.p}`;
        dist.set(startKey, 0n);
        pq.push({ ...startNode, cost: 0n });

        while (pq.size > 0) {
          const { r, c, p, cost } = pq.pop();
          const currKey = `${r},${c},${p}`;

          // Skip outdated queue entries if a cheaper path to this port was already found
          if (cost > dist.get(currKey)) continue;

          // MOVE 1 (Internal): Travel through the inside of sub-room (r, c) from port p
          // to another port nextP on the same sub-room, adding its pre-computed cost
          const internalTable = childDists[r][c][p];
          for (const nextP of PORTS) {
            if (nextP === p) continue;
            const stepCost = internalTable[nextP];
            if (stepCost === Infinity) continue; // No path between these two ports

            const newCost = cost + stepCost;
            const nextKey = `${r},${c},${nextP}`;
            if (!dist.has(nextKey) || newCost < dist.get(nextKey)) {
              dist.set(nextKey, newCost);
              pq.push({ r, c, p: nextP, cost: newCost });
            }
          }

          // MOVE 2 (Bridge): Step 1 cell across the border from port p into the
          // matching opposite port of the neighboring sub-room (cost = 1n step)
          let nr = r, nc = c, np = null;
          if (p === "T" && r > 0) { nr = r - 1; np = "B"; }
          else if (p === "B" && r < N - 1) { nr = r + 1; np = "T"; }
          else if (p === "L" && c > 0) { nc = c - 1; np = "R"; }
          else if (p === "R" && c < N - 1) { nc = c + 1; np = "L"; }

          if (np !== null) {
            const bridgeCost = cost + 1n;
            const bridgeKey = `${nr},${nc},${np}`;
            if (!dist.has(bridgeKey) || bridgeCost < dist.get(bridgeKey)) {
              dist.set(bridgeKey, bridgeCost);
              pq.push({ r: nr, c: nc, p: np, cost: bridgeCost });
            }
          }
        }

        // Extract the shortest distances from startPort to all 4 outer macro-ports
        for (const endPort of PORTS) {
          const endNode = macroStarts[endPort];
          const endKey = `${endNode.r},${endNode.c},${endNode.p}`;
          if (dist.has(endKey)) {
            result[startPort][endPort] = dist.get(endKey);
          }
        }
      }

      // Cache and return the collapsed 4x4 distance table for this room and level
      memo.set(key, result);
      return result;
    }

    // "0 expansions" expands the initial room's layout once (depth = 1)
    const topDistances = getPortDistances(rootId, expansions + 1);
    // Return the shortest distance from the Left outer edge to the Right outer edge
    return topDistances.L.R;
  }

  const fewestSteps = solveShortestPath(puzzleInput, "T", 8).toString();

  document.getElementById("answer").innerText = fewestSteps;
  console.log("Fewest steps required:", fewestSteps);
});
