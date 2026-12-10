"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 9 Part 2 answer: 8650695882

  const grid = puzzleInput.trim().split("\n").map(line => line.trim().split(""));
  const rows = grid.length;
  const cols = grid[0].length;

  // Directions each character connects to
  const CONNECTIONS = {
    '|': { U: true, D: true, L: false, R: false },
    '-': { U: false, D: false, L: true, R: true },
    'F': { U: false, D: true, L: false, R: true },
    '7': { U: false, D: true, L: true, R: false },
    'L': { U: true, D: false, L: false, R: true },
    'J': { U: true, D: false, L: true, R: false }
  };

  // Tie-breaking priority when multiple pipes are valid for a cell
  const PIPE_PRIORITY = ['|', '7', 'F', 'L', 'J', '-'];

  const NEIGHBORS = [
    { dir: 'U', opp: 'D', dr: -1, dc: 0 },
    { dir: 'D', opp: 'U', dr: 1, dc: 0 },
    { dir: 'L', opp: 'R', dr: 0, dc: -1 },
    { dir: 'R', opp: 'L', dr: 0, dc: 1 }
  ];
  const NEIGHBOR_BY_DIR = Object.fromEntries(NEIGHBORS.map(n => [n.dir, n]));

  const BASE_TIMES = {
    '|': 2,
    '-': 3,
    'F': 5,
    '7': 7,
    'L': 11,
    'J': 13
  };

  // Collect all unknown '.' coordinates that need to be solved
  const dotCells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '.') dotCells.push([r, c]);
    }
  }

  let solvedAssignment = null;

  // Returns all valid pipe characters for cell (r, c) ordered by PIPE_PRIORITY.
  // Returns an empty array if the cell is in an impossible/contradictory state.
  function getValidPipes(r, c) {
    const possible = [];
    const required = [];

    for (const { dir, opp, dr, dc } of NEIGHBORS) {
      const nr = r + dr;
      const nc = c + dc;

      // Out-of-bounds edges and '#' walls block connections
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === '#') continue;

      const neighborCh = grid[nr][nc];
      if (neighborCh === '.') {
        possible.push(dir);
      } else if (CONNECTIONS[neighborCh][opp]) {
        possible.push(dir);
        required.push(dir);
      }
    }

    if (possible.length < 2 || required.length > 2) return [];

    return PIPE_PRIORITY.filter(pipe => {
      const conn = CONNECTIONS[pipe];
      // Must satisfy every neighbor already pointing into this cell
      for (const req of required) {
        if (!conn[req]) return false;
      }
      // Cannot point into a wall, grid edge, or disconnected pipe
      for (const dir of ['U', 'D', 'L', 'R']) {
        if (conn[dir] && !possible.includes(dir)) return false;
      }
      return true;
    });
  }

  // Walks the pipe chain passing through (r, c) and returns true if placing this pipe closes a loop
  // while '.' cells still remain, which would leave remaining '.' cells disconnected from a single global loop.
  function closesPrematureLoop(r, c, remainingDots) {
    if (remainingDots === 0) return false; // The final dot is allowed to close the loop

    let cr = r;
    let cc = c;
    let fromDir = null;

    while (true) {
      const curConn = CONNECTIONS[grid[cr][cc]];
      let nextDir = null;

      for (const { dir } of NEIGHBORS) {
        if (dir !== fromDir && curConn[dir]) {
          nextDir = dir;
          break;
        }
      }
      if (!nextDir) return false;

      const nb = NEIGHBOR_BY_DIR[nextDir];
      const nr = cr + nb.dr;
      const nc = cc + nb.dc;

      // Looped back to (r, c) early while unresolved '.' cells still exist
      if (nr === r && nc === c) return true;

      // Reached an open '.' endpoint, so the chain is not closed yet
      if (!CONNECTIONS[grid[nr][nc]]) return false;

      cr = nr;
      cc = nc;
      fromDir = nb.opp;
    }
  }

  // Restores cells modified during a failed search branch back to '.'
  function undoChanges(changedCells) {
    for (let k = changedCells.length - 1; k >= 0; k--) {
      const [r, c] = changedCells[k];
      grid[r][c] = '.';
    }
  }

  // Depth-first backtracking with constraint propagation and MRV ordering
  // to fill all '.' cells into a single continuous closed loop.
  function solveSingleLoop(remainingDots) {
    if (solvedAssignment) return;

    const changedCells = [];
    let progress = true;

    // 1. Propagate any cells that currently have only 1 valid pipe choice
    while (progress) {
      progress = false;
      for (let i = 0; i < dotCells.length; i++) {
        const [r, c] = dotCells[i];
        if (grid[r][c] !== '.') continue;

        const options = getValidPipes(r, c);
        if (options.length === 0) {
          undoChanges(changedCells);
          return;
        }
        if (options.length === 1) {
          grid[r][c] = options[0];
          changedCells.push([r, c]);
          remainingDots--;

          if (closesPrematureLoop(r, c, remainingDots)) {
            undoChanges(changedCells);
            return;
          }
          progress = true;
        }
      }
    }

    // 2. Minimum Remaining Values (MRV): pick the '.' cell with fewest valid pipes
    let nextCell = null;
    let nextOptions = null;

    for (let i = 0; i < dotCells.length; i++) {
      const [r, c] = dotCells[i];
      if (grid[r][c] === '.') {
        const options = getValidPipes(r, c);
        if (options.length === 0) {
          undoChanges(changedCells);
          return;
        }
        if (!nextOptions || options.length < nextOptions.length) {
          nextCell = [r, c];
          nextOptions = options;
          if (options.length === 2) break;
        }
      }
    }

    // 3. Base case: all '.' cells filled -> record winning solution
    if (!nextCell) {
      solvedAssignment = dotCells.map(([r, c]) => grid[r][c]);
    } else {
      // Try each valid pipe in priority order and recurse
      const [r, c] = nextCell;
      for (const pipe of nextOptions) {
        if (solvedAssignment) break;
        grid[r][c] = pipe;

        if (!closesPrematureLoop(r, c, remainingDots - 1)) {
          solveSingleLoop(remainingDots - 1);
        }

        grid[r][c] = '.';
      }
    }

    undoChanges(changedCells);
  }

  // Solve the grid and apply the final pipe assignment
  solveSingleLoop(dotCells.length);

  if (solvedAssignment) {
    dotCells.forEach(([r, c], idx) => {
      grid[r][c] = solvedAssignment[idx];
    });
  }

  // Calculate final weighted pipe time across the completed grid
  let totalTime = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = grid[r][c];
      if (BASE_TIMES[ch] !== undefined) {
        totalTime += BASE_TIMES[ch] * (1 + r + c * 1000);
      }
    }
  }

  document.getElementById("answer").innerText = totalTime;
  console.log("Total microseconds:", totalTime);
});
