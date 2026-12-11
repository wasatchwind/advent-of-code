"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 11 Part 1 answer: 136497791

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

  // Runs the parsed list of instructions starting from given initial value 2026
  function runInstructions(instructions, initialValue) {
    // Convert the starting value to BigInt so all math stays in BigInt
    let acc = BigInt(initialValue);

    // Loop through each instruction object one by one
    for (const { op, val, cmp, condVal } of instructions) {
      // If there is a condition and it is NOT met, skip the rest of this loop step
      if (cmp === "<" && !(acc < condVal)) continue;
      if (cmp === ">" && !(acc > condVal)) continue;

      // Update acc using the specified operation
      if (op === "ADD") {
        acc = acc + val;
      } else if (op === "SUB_FROM") {
        acc = val - acc;
      }
    }

    return acc;
  }

  const instructions = parseInstructions(puzzleInput);
  const result = runInstructions(instructions, 2026).toString(); // Print BigInt cleanly (remove trailing "n")

  document.getElementById("answer").innerText = result;
  console.log("The location ID for item 2026 is:", result);
});
