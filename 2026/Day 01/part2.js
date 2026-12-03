"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 1 Part 2 answer: 65444400

  const ids = puzzleInput.trim().split("\n").map(d => Number(d));
  const counts = new Map();

  for (const id of ids) {
    counts.set(+id, (counts.get(+id) || 0) + 1);
  }

  const top3Multiplied = [...counts]
    .sort((a, b) => a[1] - b[1]) // Part 2 just switch sort to ascending
    .slice(0, 3)
    .reduce((acc, [num]) => acc * num, 1);

  document.getElementById("answer").innerText = top3Multiplied
  console.log("Multiplying the 3 IDs which appear most often yields", top3Multiplied);
});
