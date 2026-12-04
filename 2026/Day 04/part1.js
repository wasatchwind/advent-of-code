"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 4 Part 1 answer: 7979

  const barcodes = puzzleInput.trim().split("\n");
  let total = 0;

  for (const barcode of barcodes) {
    const shortest = findShortestPatternLength(barcode.trim());
    total += shortest;
  }

  function findShortestPatternLength(barcode) {
    const n = barcode.length;

    // Test every possible pattern length L from 1 to n
    for (let L = 1; L <= n; L++) {
      let isValid = true;

      // Check each index within the candidate pattern of length L
      for (let offset = 0; offset < L; offset++) {
        let requiredChar = null;

        // Step through the input string in jumps of L
        for (let i = offset; i < n; i += L) {
          const char = barcode[i];
          if (char === '?') continue;

          if (requiredChar === null) {
            requiredChar = char; // Lock in the first non-wildcard character
          } else if (char !== requiredChar) {
            isValid = false; // Conflict found; this length L cannot work
            break;
          }
        }

        if (!isValid) break;
      }

      // L checked in ascending order so the first valid L is the shortest
      if (isValid) return L;
    }

    return n;
  }

  document.getElementById("answer").innerText = total;
  console.log("Total number of required instructions:", total);
});
