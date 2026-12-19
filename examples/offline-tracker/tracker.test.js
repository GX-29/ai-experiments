"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Tracker = require("./tracker.js");

function start() {
  const storage = Tracker.memory();
  const app = Tracker.open(storage);
  const initial = app.reset();
  return { storage, app, initial };
}

test("staging keeps the active version at v1", () => {
  const { app, initial } = start();
  assert.deepEqual(app.stage(), { ...initial, pending: true });
});

test("a fresh instance resumes the update and retains image references", () => {
  const { storage, app, initial } = start();
  app.stage();
  const after = Tracker.open(storage).restart();
  assert.equal(after.active, 2);
  assert.equal(after.pending, false);
  assert.deepEqual(after.sets, initial.sets);
  assert.deepEqual(after.sets.map(s => s.imageRef), ["leg", "chest", "leg"]);
});

test("restarting twice cannot duplicate history", () => {
  const { app } = start();
  app.stage();
  const installed = app.restart();
  assert.deepEqual(app.restart(), installed);
  assert.throws(() => app.stage(), /already installed/);
});

test("a corrupted image reference stops activation, leaving v1 readable", () => {
  const { app, storage, initial } = start();
  app.stage();
  const rows = JSON.parse(storage.getItem("haf.gym-demo.v2"));
  rows[0].imageRef = "chest";
  storage.setItem("haf.gym-demo.v2", JSON.stringify(rows));
  assert.throws(() => app.restart(), /failed verification/);
  assert.deepEqual(app.inspect().sets, initial.sets);
  assert.equal(app.inspect().active, 1);
  app.stage();
  assert.equal(app.restart().active, 2);
});

test("reject invalid records and duplicate IDs", () => {
  const { app, storage } = start();
  const rows = JSON.parse(storage.getItem("haf.gym-demo.v1"));
  for (const bad of [[rows[0], rows[0]], [{ ...rows[0], reps: -1 }], [null]]) {
    storage.setItem("haf.gym-demo.v1", JSON.stringify(bad));
    assert.throws(() => app.stage(), /Invalid workout record/);
  }
});

test("a storage quota failure during staging leaves the original accessible", () => {
  const { storage, app, initial } = start();
  storage.setItem = () => { throw Error("Quota exceeded"); };
  assert.throws(() => app.stage(), /Quota exceeded/);
  assert.deepEqual(app.inspect(), initial);
});

test("interruption after the active pointer changed is recoverable", () => {
  const { storage, app } = start();
  app.stage();
  const remove = storage.removeItem;
  storage.removeItem = () => { throw Error("Interrupted"); };
  assert.throws(() => app.restart(), /Interrupted/);
  storage.removeItem = remove;
  assert.equal(Tracker.open(storage).restart().active, 2);
  assert.equal(app.inspect().sets.length, 3);
});

test("reset touches only sample keys", () => {
  const { storage, app, initial } = start();
  storage.setItem("unrelated", "preserve");
  app.stage();
  app.restart();
  assert.deepEqual(app.reset(), initial);
  assert.equal(storage.getItem("unrelated"), "preserve");
});

test("initial page load seeds data once and retains the staged update", () => {
  const storage = Tracker.memory();
  const fresh = Tracker.open(storage);
  assert.equal(fresh.load().sets.length, 3);
  fresh.stage();
  assert.equal(Tracker.open(storage).load().pending, true);
});
