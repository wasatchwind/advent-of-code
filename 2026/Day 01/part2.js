"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 1 Part 2 answer: 65444400

  const ids = puzzleInput.trim().split("\n").map(d => Number(d));

  function getBottom3ByFrequency(data) {
    const counts = new Map();

    // Count the frequency of each number
    for (const num of data) {
      counts.set(num, (counts.get(num) || 0) + 1);
    }

    // Sort by count ascending and take the top 3 numbers
    return [...counts.entries()]
      .sort((a, b) => a[1] - b[1] || a[0] - b[0])
      .slice(0, 3)
      .map(entry => entry[0]);
  }

  const bottom3Multiplied = getBottom3ByFrequency(ids).reduce((a, b) => a * b);

  document.getElementById("answer").innerText = bottom3Multiplied
  console.log("Multiplying the 3 IDs which appear least often yields", bottom3Multiplied);
});
