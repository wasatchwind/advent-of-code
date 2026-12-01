"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 1 Part 1 answer: 50516100

  const ids = puzzleInput.trim().split("\n").map(d => Number(d));

  function getTop3Modes(data) {
    const counts = new Map();

    // Count the frequency of each number
    for (const num of data) {
      counts.set(num, (counts.get(num) || 0) + 1);
    }

    // Sort by count descending and take the top 3 numbers
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(entry => entry[0]);
  }

  const top3Multiplied = getTop3Modes(ids).reduce((a, b) => a * b);

  document.getElementById("answer").innerText = top3Multiplied
  console.log("Multiplying the 3 IDs which appear most often yields", top3Multiplied);
});
