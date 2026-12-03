"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 2 Part 1 answer: 3930

  const instructions = puzzleInput.trim().split("").map(d => d);
  const basePattern = ["r", "o", "y", "g", "b", "v"];
  const len = basePattern.length;

  let index = 0;
  let distance = 0;

  for (const instruction of instructions) {
    const target = basePattern.indexOf(instruction);
    distance += ((target - index + len) % len) || len;
    index = target;
  }

  document.getElementById("answer").innerText = distance;
  console.log("Total distanced traveled:", distance);
});
