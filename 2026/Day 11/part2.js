"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 11 Part 2 answer: 196886279602930

  // Converts puzzle input text into an array of structured instruction objects
  function parseInstructions(input) {
    // Regex breakdown:
    // ^acc =             -> Line must start with "acc = "
    // (.+?)              -> Capture Group 1: the math part (e.g., "acc + 48" or "1538 - acc")
    // (?:                -> Start of an optional non-capturing group for the "if" condition
    //   if acc           -> Matches literal " if acc "
    //   ([<>])           -> Capture Group 2: the comparison symbol ("<" or ">")
    //   (-?\d+)          -> Capture Group 3: the condition number (including optional "-" sign)
    // )?$                -> End of optional group (? makes it optional) and end of line ($)
    const lineRegex = /^acc = (.+?)(?: if acc ([<>]) (-?\d+))?$/;

    return input
      .trim()               // Remove any extra blank lines at the start or end
      .split("\n")          // Split the text into an array of individual lines
      .map(line => {
        // Test the line against regex to extract its parts
        const match = line.trim().match(lineRegex);

        // Unpack the captured groups from the regex match; ignore index 0 which is the full string
        const [, expr, cmp, condVal] = match;

        // Identify which math operation is being performed and extract the number
        let op, val;
        if (expr.startsWith("acc + ")) {
          op = "ADD";
          val = BigInt(expr.slice(6)); // "acc + " is 6 characters long, so slice(6) grabs everything after it
        } else if (expr.endsWith(" - acc")) {
          op = "SUB_FROM";
          val = BigInt(expr.slice(0, -6)); // " - acc" is 6 characters long, so slice(0, -6) grabs everything before it
        }

        // Return a clean object using BigInt so very large numbers won't lose precision
        return {
          op,                                                     // "ADD" or "SUB_FROM"
          val,                                                    // Number to add or subtract from (as BigInt)
          cmp: cmp || null,                                       // "<", ">", or null if unconditional
          condVal: condVal !== undefined ? BigInt(condVal) : null // Threshold number (as BigInt) or null
        };
      });
  }

  // Merges overlapping or adjacent [min, max] BigInt intervals to keep the list small
  function mergeIntervals(intervals) {
    if (intervals.length <= 1) return intervals;

    // Sort by min ascending
    intervals.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));

    const merged = [intervals[0]];
    for (let i = 1; i < intervals.length; i++) {
      const prev = merged[merged.length - 1];
      const curr = intervals[i];

      if (curr[0] <= prev[1] + 1n) {
        if (curr[1] > prev[1]) prev[1] = curr[1];
      } else {
        merged.push(curr);
      }
    }
    return merged;
  }

  // Works backward using [min, max] BigInt ranges instead of individual numbers
  function findAllLocationIntervals(instructions, targetValue) {
    const target = BigInt(targetValue);
    // Start with a single interval containing only the target value: [target, target]
    let intervals = [[target, target]];

    for (let i = instructions.length - 1; i >= 0; i--) {
      const { op, val, cmp, condVal } = instructions[i];
      const nextIntervals = [];

      for (const [minAfter, maxAfter] of intervals) {
        // Branch 1: The instruction executed - undo math across the entire [min, max] range at once
        let prevMin, prevMax;
        if (op === "ADD") {
          prevMin = minAfter - val;
          prevMax = maxAfter - val;
        } else {
          // Subtraction reverses the endpoints: [min, max] -> [val - max, val - min]
          prevMin = val - maxAfter;
          prevMax = val - minAfter;
        }

        // Clamp the inverted range to only the values that satisfy the "if" condition
        if (cmp === null) {
          nextIntervals.push([prevMin, prevMax]);
        } else if (cmp === "<") {
          const clampedMax = prevMax < condVal - 1n ? prevMax : condVal - 1n;
          if (prevMin <= clampedMax) nextIntervals.push([prevMin, clampedMax]);
        } else if (cmp === ">") {
          const clampedMin = prevMin > condVal + 1n ? prevMin : condVal + 1n;
          if (clampedMin <= prevMax) nextIntervals.push([clampedMin, prevMax]);
        }

        // Branch 2: Instruction was skipped (condition was false) - keep only the portion of [minAfter, maxAfter] that fails the condition
        if (cmp === "<") {
          // Fails "< condVal" means ">= condVal"
          const clampedMin = minAfter > condVal ? minAfter : condVal;
          if (clampedMin <= maxAfter) nextIntervals.push([clampedMin, maxAfter]);
        } else if (cmp === ">") {
          // Fails "> condVal" means "<= condVal"
          const clampedMax = maxAfter < condVal ? maxAfter : condVal;
          if (minAfter <= clampedMax) nextIntervals.push([minAfter, clampedMax]);
        }
      }

      // Combine touching/overlapping ranges after each step
      intervals = mergeIntervals(nextIntervals);
    }

    return intervals;
  }

  const instructions = parseInstructions(puzzleInput);
  const validIntervals = findAllLocationIntervals(instructions, 2026);

  // Total count of valid location IDs
  let totalCount = 0n;
  for (const [min, max] of validIntervals) {
    totalCount += max - min + 1n;
  }

  document.getElementById("answer").innerText = totalCount.toString();
  console.log("Total count of valid location IDs that produce 2026:", totalCount.toString());
});
