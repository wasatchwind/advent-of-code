"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 3 Part 2 answer: 1573

  const treeMap = puzzleInput.trim().split("\n").map(line => [...line]);
  const rows = treeMap.length;
  const cols = treeMap[0].length;

  // Catalog all tree coordinates into a set
  const allTrees = [];
  const treeSet = new Set();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (treeMap[r][c] === '#') {
        allTrees.push([r, c]);
        treeSet.add(`${r},${c}`);
      }
    }
  }

  const uniqueSquares = new Set();

  for (let i = 0; i < allTrees.length; i++) {
    const [r1, c1] = allTrees[i];

    for (let j = 0; j < allTrees.length; j++) {
      if (i === j) continue;
      const [r2, c2] = allTrees[j];

      // Vector from P1 to P2
      const dr = r2 - r1;
      const dc = c2 - c1;

      const p3 = `${r1 - dc},${c1 + dr}`;
      const p4 = `${r2 - dc},${c2 + dr}`;

      if (treeSet.has(p3) && treeSet.has(p4)) {
        // Sort the 4 corners so the same square always produces the exact same key
        const squareKey = [`${r1},${c1}`, `${r2},${c2}`, p3, p4].sort().join('|');
        uniqueSquares.add(squareKey);
      }
    }
  }

  document.getElementById("answer").innerText = uniqueSquares.size;
  console.log("Total count of squares:", uniqueSquares.size);
});
