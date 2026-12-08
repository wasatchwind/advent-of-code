"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 8 Part 1 answer: stnqtjcnqfwjcnsn

  const inputLines = puzzleInput.split("\n");
  const seed = inputLines[0].split(/\s/)[1];
  const start = Number(inputLines[1].match(/\d+/)[0]);
  const length = Number(inputLines[2].match(/\d+/)[0]);

  let current = seed;
  let step = 1;

  // Convert 1-based start position to 0-based index
  const startIndex = start - 1;

  while (current.length < startIndex + length) {
    // Step N takes N characters starting at 1-based position N (0-based index step - 1)
    const chunk = current.slice(step - 1, step - 1 + step);
    const reversed = chunk.split("").reverse().join("");

    current += reversed;
    step++;
  }

  const password = current.slice(startIndex, startIndex + length);

  document.getElementById("answer").innerText = password;
  console.log("Password:", password);
});
