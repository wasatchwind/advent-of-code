"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 5 Part 1 answer: 14502

  const maxPresses = 3;

  // Split input by whitespace and parse each "[button]" token into an object
  const buttons = puzzleInput.trim().split(/\s+/).map(token => {
    const clean = token.slice(1, -1); // Strip outer '[' and ']' characters

    // Match digits only (e.g., "9")
    if (/^\d+$/.test(clean)) return { type: "number", num: Number(clean) };
    // Match '*' followed by digits (e.g., "*9")
    if (/^\*\d+$/.test(clean)) return { type: "multiply", num: Number(clean.slice(1)) };
    // Match '/' followed by digits (e.g., "/2")
    if (/^\/\d+$/.test(clean)) return { type: "divide", num: Number(clean.slice(1)) };
    // Match replacement pattern (e.g., "1->9")
    if (clean.includes("->")) {
      const [from, to] = clean.split("->");
      return { type: "replace", from, to };
    }
    // Fallback for standalone keywords like "oct" or "bksp"
    return { type: clean, num: null };
  });

  // Store unique reachable numbers using a Set
  const reached = new Set([0]);
  let queue = [0]; // Tracks numbers reached in the current step (Breadth-First Search)

  for (let step = 0; step < maxPresses; step++) {
    const nextQueue = [];

    for (const val of queue) {
      for (const btn of buttons) {
        const nextVal = applyButton(val, btn);
        reached.add(nextVal);
        nextQueue.push(nextVal);
      }
    }
    queue = nextQueue;
  }

  // Convert the Set to an array and sum
  const totalSum = [...reached].reduce((sum, num) => sum + num, 0);

  function applyButton(currentNum, button) {
    switch (button.type) {
      case "number":
        // Concatenate as strings to append digits, then convert back to a number
        return Number(`${currentNum}${button.num}`);
      case "multiply":
        return currentNum * button.num;
      case "divide":
        // Math.trunc drops the decimal remainder (integer division toward zero)
        return Math.trunc(currentNum / button.num);
      case "replace":
        // Convert to string to swap all matching digits, then parse back to number
        return Number(String(currentNum).replaceAll(button.from, button.to));
      case "oct":
        // .toString(8) converts the number to base-8 text; Number() reads it as base-10
        return Number(currentNum.toString(8));
      case "bksp":
        // Dividing by 10 and truncating removes the rightmost digit
        return Math.trunc(currentNum / 10);
      default:
        return currentNum;
    }
  }

  document.getElementById("answer").innerText = totalSum;
  console.log("The sum of every number reachable is:", totalSum);
});
