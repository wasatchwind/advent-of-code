"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 2 Part 2 answer: 6433

  const instructions = puzzleInput.trim().split("").map(d => d);
  const basePattern = ["r", "o", "y", "g", "b", "v"];
  const len = basePattern.length;

  const stepCost = (instruction) => ((basePattern.indexOf(instruction) - 0 + len) % len) || len;
  const sortedInstructions = [...instructions].sort((a, b) => stepCost(b) - stepCost(a));

  let index = 0;
  let distance = 0;

  for (const instruction of sortedInstructions) {
    const target = basePattern.indexOf(instruction);
    distance += ((target - index + len) % len) || len;
    index = target;
  }

  document.getElementById("answer").innerText = distance
  console.log("Total distanced traveled with a rearranged program:", distance);
});
