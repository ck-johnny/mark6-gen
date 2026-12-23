import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

// Simulate an update on an origin shared with other apps. The cache store is disposable.
test("MK3 activation removes only this app's obsolete caches", async () => {
  const handlers = {};
  const stores = new Map([
    ["mark6-gen-v1", "obsolete shell"],
    ["mark6-gen-v1.1.2", "previous shell"],
    ["sibling-app-v9", "sibling pages"],
    ["mark6-gen-viewer-v2", "similarly named sibling"],
  ]);
  let claimed = false;
  runInNewContext(readFileSync(new URL("../service-worker.js", import.meta.url), "utf8"), {
    self: {
      addEventListener(name, callback) { handlers[name] = callback; },
      skipWaiting() {},
      clients: { async claim() { claimed = true; } },
    },
    caches: {
      async open(name) { return { async addAll() { stores.set(name, "current shell"); } }; },
      async keys() { return [...stores.keys()]; },
      async delete(name) { return stores.delete(name); },
    },
  });
  for (const type of ["install", "activate"]) {
    let task;
    handlers[type]({ waitUntil(promise) { task = promise; } });
    assert.ok(task, `${type} must wait for its cache work`);
    await task;
  }
  assert.deepEqual([...stores.values()].sort(), ["current shell", "sibling pages", "similarly named sibling"]);
  assert.ok(claimed, "The updated worker must take over open pages");
});
