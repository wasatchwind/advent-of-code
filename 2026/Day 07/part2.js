"use strict";
// Use event listener to execute JS after puzzle input is received via text file
document.addEventListener("puzzleInputLoaded", () => {

  // Day 7 Part 2 answer: 11999,14259

  const target = "X";
  const rules = [];
  const names = new Set();

  // Parse each line of the puzzle input and store every instruction.
  // Use an array instead of a Map because the same name can have
  // multiple instructions, and all need to be preserved.
  for (const line of puzzleInput.trim().split("\n")) {
    let match;

    // 1. Absolute position: "ABC is at x,y"
    if ((match = line.trim().match(/^(\w+) is at (-?\d+),(-?\d+)$/))) {
      const [, id, x, y] = match;
      rules.push({ type: "fixed", id, x: Number(x), y: Number(y) });
      names.add(id);
    }

    // 2. Relative offset: "DEF is + or - x,+ or - y from ABC"
    else if ((match = line.trim().match(/^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/))) {
      const [, id, dx, dy, base] = match;
      rules.push({ type: "offset", id, dx: Number(dx), dy: Number(dy), base });
      names.add(id);
      names.add(base);
    }

    // 3. Midpoint: "ABC is between DEF and GHI"
    else if ((match = line.trim().match(/^(\w+) is between (\w+) and (\w+)$/))) {
      const [, id, a, b] = match;
      rules.push({ type: "between", id, a, b });
      names.add(id);
      names.add(a);
      names.add(b);
    }
  }

  // Create a consistent numeric index for every unique name.
  // This allows names to be used as columns in the equation system.
  const ids = [...names].sort();
  const index = new Map(ids.map((id, i) => [id, i]));

  function solveAxis(axis) {

    // Convert every puzzle instruction into a linear equation.
    // Each equation represents either an x-coordinate or a y-coordinate.
    const rows = rules.map(rule => {
      const terms = new Map();

      // Add a coefficient for a name, combining coefficients
      // if the same name appears more than once in an equation.
      const add = (id, value) => {
        const i = index.get(id);
        const next = (terms.get(i) || 0) + value;
        if (Math.abs(next) < 1e-12) terms.delete(i);
        else terms.set(i, next);
      };

      // Fixed position: name = coordinate
      if (rule.type === "fixed") {
        add(rule.id, 1);
        return { terms, rhs: axis === "x" ? rule.x : rule.y };
      }

      // Relative offset: name - base = offset
      if (rule.type === "offset") {
        add(rule.id, 1);
        add(rule.base, -1);
        return { terms, rhs: axis === "x" ? rule.dx : rule.dy };
      }

      // Midpoint: 2 * name - a - b = 0
      add(rule.id, 2);
      add(rule.a, -1);
      add(rule.b, -1);
      return { terms, rhs: 0 };
    });

    let pivotRow = 0;
    const pivots = [];
    const eps = 1e-10;

    // Gaussian elimination:
    // Reduce the equations to identify which coordinates can be solved.
    // Each pivot identifies a variable that can be determined from the equations.
    for (let col = 0; col < ids.length && pivotRow < rows.length; col++) {
      let selected = pivotRow;

      // Find a row with a nonzero coefficient for the current variable.
      while (selected < rows.length &&
        Math.abs(rows[selected].terms.get(col) || 0) < eps) {
        selected++;
      }

      // No pivot found: this variable is not independently determined here.
      if (selected === rows.length) continue;

      // Move the selected equation into the current pivot position.
      [rows[pivotRow], rows[selected]] = [rows[selected], rows[pivotRow]];

      // Normalize the pivot equation so its pivot coefficient equals 1.
      const pivot = rows[pivotRow].terms.get(col);

      for (const [j, value] of rows[pivotRow].terms) {
        const normalized = value / pivot;
        if (Math.abs(normalized) < eps) rows[pivotRow].terms.delete(j);
        else rows[pivotRow].terms.set(j, normalized);
      }

      rows[pivotRow].rhs /= pivot;

      // Eliminate the current variable from all equations below the pivot.
      for (let r = pivotRow + 1; r < rows.length; r++) {
        const factor = rows[r].terms.get(col) || 0;
        if (Math.abs(factor) < eps) continue;

        rows[r].terms.delete(col);

        for (const [j, value] of rows[pivotRow].terms) {
          if (j === col) continue;

          const next = (rows[r].terms.get(j) || 0) - factor * value;

          if (Math.abs(next) < eps) rows[r].terms.delete(j);
          else rows[r].terms.set(j, next);
        }

        rows[r].rhs -= factor * rows[pivotRow].rhs;
      }

      pivots.push(col);
      pivotRow++;
    }

    // Back substitution - work upward through the reduced equations to calculate coordinates.
    // Variables without pivots are free variables - initialize them to zero.
    const values = Array(ids.length).fill(0);

    for (let r = pivotRow - 1; r >= 0; r--) {
      const col = pivots[r];
      let value = rows[r].rhs;

      for (const [j, coefficient] of rows[r].terms) {
        if (j !== col) value -= coefficient * values[j];
      }

      values[col] = value;
    }

    return values;
  }

  // Solve the puzzle independently for x and y coordinates.
  const x = solveAxis("x");
  const y = solveAxis("y");

  // Retrieve the target's coordinates
  const targetCoords = `${x[index.get(target)]},${y[index.get(target)]}`;

  document.getElementById("answer").innerText = targetCoords;
  console.log("X coordinates:", targetCoords);
});
