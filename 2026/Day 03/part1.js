"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 3 Part 1 answer: 355

  const treeMap = puzzleInput.trim().split("\n").map(line => [...line]);
  const rows = treeMap.length;
  const cols = treeMap[0].length;
  let squareCount = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Skip if current character (top left) isn't a tree ("#")
      if (treeMap[r][c] !== '#') continue;

      // Test every possible side length "size" that fits inside the grid
      const maxSize = Math.min(rows - 1 - r, cols - 1 - c);

      for (let size = 1; size <= maxSize; size++) {
        const hasTopRight = treeMap[r][c + size] === '#';
        const hasBottomLeft = treeMap[r + size][c] === '#';
        const hasBottomRight = treeMap[r + size][c + size] === '#';

        if (hasTopRight && hasBottomLeft && hasBottomRight) {
          squareCount++;
        }
      }
    }
  }

    document.getElementById("answer").innerText = squareCount
    console.log("Total count of squares:", squareCount);
});
