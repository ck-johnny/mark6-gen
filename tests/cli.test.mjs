import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../bin/mark6-gen.js", import.meta.url));

function run(...args) {
  const result = spawnSync(process.execPath, [cli, ...args], {
    encoding: "utf8", timeout: 5000,
  });
  assert.ifError(result.error);
  return result;
}

function checkDraw(rows, count) {
  const numbers = [];
  for (const row of rows) {
    const values = row.trim().split(/\s+/).map(Number);
    assert.equal(values.length, Math.min(3, count - numbers.length));
    numbers.push(...values);
  }
  assert.equal(numbers.length, count);
  for (const [index, value] of numbers.entries()) {
    assert.ok(Number.isInteger(value) && value >= 1 && value <= 49);
    if (index > 0) assert.ok(numbers[index - 1] < value, "draw must be sorted and unique");
  }
}

test("MK1 default, numeric alias and maximum draw have three numbers per full row", () => {
  for (const [args, count] of [[[], 7], [["5"], 5], [["numbers", "49"], 49]]) {
    const result = run(...args);
    assert.equal(result.status, 0, result.stderr);
    const [header, ...rows] = result.stdout.trimEnd().split(/\r?\n/);
    assert.ok(header.endsWith(` ${count} numbers`));
    checkDraw(rows, count);
  }
});

test("MK2 default, explicit and maximum set counts keep draws separate", () => {
  for (const [args, count] of [[["sets"], 2], [["sets", "2"], 2], [["sets", "100"], 100]]) {
    const result = run(...args);
    assert.equal(result.status, 0, result.stderr);
    const [header, ...sets] = result.stdout.trimEnd().split(/\r?\n\r?\n/);
    assert.ok(header.endsWith(` ${count} sets`));
    assert.equal(sets.length, count);
    for (const [index, draw] of sets.entries()) {
      const [label, ...rows] = draw.split(/\r?\n/);
      assert.equal(label, `Set ${index + 1}`);
      checkDraw(rows, 6);
    }
  }
});

test("MK1 and MK2 invalid counts fail without printing a draw", () => {
  for (const [mode, maximum] of [["numbers", 49], ["sets", 100]]) {
    for (const count of ["0", "-1", "3.5", "bad", String(maximum + 1)]) {
      const result = run(mode, count);
      assert.equal(result.status, 1, `${mode} ${count}`);
      assert.equal(result.stdout, "");
      assert.match(result.stderr, /Error: (Number|Set) count/);
    }
  }
});
