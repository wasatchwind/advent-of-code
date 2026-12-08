"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 8 Part 2 answer: stfwncjtqstfwjcq

  const inputLines = puzzleInput.trim().split(/\r?\n/);
  const seed = inputLines[0].split(/\s+/)[1];
  const start = BigInt(inputLines[1].match(/\d+/)[0]); // BigInt needed for Part 2
  const length = Number(inputLines[2].match(/\d+/)[0]);

  // Add the Part 2 offset and convert to a 0-based index
  const part2Offset = BigInt("100000000000000");
  const startIndex = start + part2Offset - BigInt(1);

  // Computes the exact integer square root of a BigInt using Newton's method
  function bigIntSqrt(n) {
    n = BigInt(n);
    if (n < BigInt(2)) return n;

    // Start with a power-of-2 initial guess guaranteed to be >= sqrt(n)
    let x = BigInt(1) << ((BigInt(n.toString(2).length) + BigInt(1)) >> BigInt(1));

    // Refine the guess downward until it converges on the floor of sqrt(n)
    while (true) {
      const y = (x + n / x) >> BigInt(1);
      if (y >= x) return x;
      x = y;
    }
  }

  // Traces a character at targetIndex backward through the steps until it lands in the original seed
  function getCharAt(targetIndex, seedStr) {
    const L0 = BigInt(seedStr.length);
    let idx = BigInt(targetIndex);

    // Repeat until the index falls within the original seed's bounds
    while (idx >= L0) {
      // Solve the quadratic growth formula L0 + s*(s-1)/2 <= idx to find which step 's' created idx
      const s = (BigInt(1) + bigIntSqrt(BigInt(1) + BigInt(8) * (idx - L0))) / BigInt(2);

      // Calculate the total string length right before step 's' appended its characters
      const prevLen = L0 + (s * (s - BigInt(1))) / BigInt(2);

      // Map idx backward to its source position before step 's' sliced and reversed it
      idx = BigInt(2) * s + prevLen - BigInt(2) - idx;
    }

    return seedStr[Number(idx)];
  }

  // Build the final password one character at a time
  let password = "";
  for (let offset = BigInt(0); offset < BigInt(length); offset++) {
    password += getCharAt(startIndex + offset, seed);
  }

  document.getElementById("answer").innerText = password;
  console.log("Password:", password);
});
