"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 9 Part 1 answer: 7917554176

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

  // Lookup table to convert a sorted 2-direction key back to a character
  const DIRS_TO_CHAR = {
    'DU': '|',
    'LR': '-',
    'DR': 'F',
    'DL': '7',
    'RU': 'L',
    'LU': 'J'
  };

  const NEIGHBORS = [
    { dir: 'U', opp: 'D', dr: -1, dc: 0 },
    { dir: 'D', opp: 'U', dr: 1, dc: 0 },
    { dir: 'L', opp: 'R', dr: 0, dc: -1 },
    { dir: 'R', opp: 'L', dr: 0, dc: 1 }
  ];

  const BASE_TIMES = {
    '|': 2,
    '-': 3,
    'F': 5,
    '7': 7,
    'L': 11,
    'J': 13
  };
  let changed = true;

  // Keep scanning until a full pass makes zero changes (possible known grid is complete)
  while (changed) {
    changed = false;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c] !== '.') continue;

        const possibleDirs = [];
        const requiredDirs = [];

        for (const { dir, opp, dr, dc } of NEIGHBORS) {
          const nr = r + dr;
          const nc = c + dc;

          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === '#') {
            continue;
          }

          const neighborChar = grid[nr][nc];

          if (neighborChar === '.') {
            possibleDirs.push(dir);
          } else if (CONNECTIONS[neighborChar][opp]) {
            possibleDirs.push(dir);
            requiredDirs.push(dir);
          }
        }

        // Case A: Only 2 directions are possible, so both must be used
        if (possibleDirs.length === 2) {
          grid[r][c] = DIRS_TO_CHAR[possibleDirs.sort().join('')];
          changed = true;
        }
        // Case B: 2 neighbors already point into this cell, locking in its shape
        else if (requiredDirs.length === 2) {
          grid[r][c] = DIRS_TO_CHAR[requiredDirs.sort().join('')];
          changed = true;
        }
      }
    }
  }

  // Calculate total weighted pipe time
  let totalTime = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = grid[r][c];
      if (BASE_TIMES[ch] !== undefined) {
        const coordMultiplier = 1 + r + (c * 1000);
        totalTime += BASE_TIMES[ch] * coordMultiplier;
      }
    }
  }

  document.getElementById("answer").innerText = totalTime;
  console.log("Total microseconds to print a partially repaired PCB:", totalTime);
});
