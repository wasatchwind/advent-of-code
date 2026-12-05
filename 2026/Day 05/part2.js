"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 5 Part 2 answer: 41934935

  // Split input by whitespace and parse each "[button]" token into an object
  const buttons = puzzleInput.trim().split(/\s+/).map(token => {
    const clean = token.slice(1, -1);

    if (/^\d+$/.test(clean)) return { type: "number", num: Number(clean) };
    if (/^\*\d+$/.test(clean)) return { type: "multiply", num: Number(clean.slice(1)) };
    if (/^\/\d+$/.test(clean)) return { type: "divide", num: Number(clean.slice(1)) };
    if (clean.includes("->")) {
      const [from, to] = clean.split("->");
      return { type: "replace", from, to };
    }
    return { type: clean, num: null };
  });

  // Store unique reachable numbers using a Set
  const reached = new Set([0]);
  let queue = [0]; // Tracks numbers reached in the current step (Breadth-First Search)

  // Keep exploring until no new numbers can be reached for Part 2
  while (queue.length > 0) {
    const val = queue.shift(); // Take the next number from the front of the queue

    for (const btn of buttons) {
      const nextVal = applyButton(val, btn);

      // Ignore moves that exceed 4 digits (must be between -9999 and 9999)
      if (Math.abs(nextVal) > 9999) continue;

      // Only add to the queue if we haven't seen this number before (prevents infinite loop)
      if (!reached.has(nextVal)) {
        reached.add(nextVal);
        queue.push(nextVal);
      }
    }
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
