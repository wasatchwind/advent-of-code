"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 7 Part 1 answer: 11165,19104

  const instructions = new Map();
  const target = "SHOVEL";

  // First parse puzzle input into instructions
  for (const line of puzzleInput.trim().split("\n")) {
    let match;

    // 1. Absolute position: "ABC is at x,y"
    if ((match = line.trim().match(/^(\w+) is at (-?\d+),(-?\d+)$/))) {
      const [, id, x, y] = match;
      instructions.set(id, {
        type: 'fixed',
        x: Number(x),
        y: Number(y),
      });
    }
    // 2. Relative offset: "DEF is + or - x,+ or - y from ABC"
    else if ((match = line.trim().match(/^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/))) {
      const [, id, dx, dy, target] = match;
      instructions.set(id, {
        type: 'offset',
        dx: Number(dx),
        dy: Number(dy),
        target,
      });
    }
    // 3. Midpoint: "SHOVEL is between ABC and DEF"
    else if ((match = line.trim().match(/^(\w+) is between (\w+) and (\w+)$/))) {
      const [, id, a, b] = match;
      instructions.set(id, {
        type: 'between',
        a,
        b,
      });
    }
  }

  // Find coordinates of "SHOVEL" with a recursive function with memoization
  function findCoords(targetId, instructions, cache = new Map()) {
    const rule = instructions.get(targetId);
    let coords = [];

    if (rule.type === "fixed") {
      coords = [rule.x, rule.y];
    }
    else if (rule.type === "offset") {
      const base = findCoords(rule.target, instructions, cache);
      coords = [base[0] + rule.dx, base[1] + rule.dy];
    }
    else if (rule.type === "between") {
      const p1 = findCoords(rule.a, instructions, cache);
      const p2 = findCoords(rule.b, instructions, cache);
      coords = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    }

    cache.set(targetId, coords);
    return coords;
  }

  const targetCoords = findCoords(target, instructions).join(",");

  document.getElementById("answer").innerText = targetCoords;
  console.log("SHOVEL coordinates:", targetCoords);
});
