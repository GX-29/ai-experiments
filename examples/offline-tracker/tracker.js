// The active version changes only after the staged copy passes read-back.
"use strict";

const Tracker = (() => {
  const prefix = "haf.gym-demo.";
  const key = name => prefix + name;

  function sample() {
    return [
      { id: 1, movement: "Leg press", kg: 90, reps: 10, image: "leg" },
      { id: 2, movement: "Chest press", kg: 45, reps: 8, image: "chest" },
      { id: 3, movement: "Leg press", kg: 95, reps: 8, image: "leg" },
    ];
  }

  function convert(rows) {
    if (!Array.isArray(rows)) throw Error("Missing workout history");
    const ids = new Set();
    return rows.map(row => {
      if (!row || !Number.isSafeInteger(row.id) || ids.has(row.id) ||
          typeof row.movement !== "string" || !row.movement.trim() ||
          !Number.isFinite(row.kg) || row.kg <= 0 ||
          !Number.isSafeInteger(row.reps) || row.reps <= 0 ||
          !["leg", "chest"].includes(row.image)) {
        throw Error("Invalid workout record");
      }
      ids.add(row.id);
      return {
        id: row.id, exercise: row.movement, load: { value: row.kg, unit: "kg" },
        repetitions: row.reps, imageRef: row.image,
      };
    });
  }

  function open(storage) {
    const read = name => JSON.parse(storage.getItem(key(name)));
    const write = (name, value) => storage.setItem(key(name), JSON.stringify(value));
    const version = () => read("active");
    const verify = () => {
      const expected = convert(read("v1"));
      const staged = read("v2");
      if (JSON.stringify(staged) !== JSON.stringify(expected)) {
        throw Error("Staged data failed verification");
      }
      return staged;
    };

    function inspect() {
      const active = version();
      if (active !== 1 && active !== 2) throw Error("Unknown data version");
      return {
        active,
        pending: read("pending") === true,
        sets: active === 1 ? convert(read("v1")) : verify(),
      };
    }

    function reset() {
      write("v1", sample());
      write("active", 1);
      storage.removeItem(key("pending"));
      storage.removeItem(key("v2"));
      return inspect();
    }

    function stage() {
      if (version() !== 1) throw Error("Update already installed");
      write("v2", convert(read("v1")));
      verify();
      write("pending", true);
      // Simulate the app closing at this point, before activation.
      return inspect();
    }

    function restart() {
      if (read("pending") === true) {
        verify();
        write("active", 2);
        storage.removeItem(key("pending"));
      }
      return inspect();
    }

    const load = () => version() === null ? reset() : inspect();
    return { load, reset, inspect, stage, restart };
  }

  function memory() {
    const data = new Map();
    return {
      getItem: name => data.get(name) ?? null,
      setItem: (name, value) => data.set(name, value),
      removeItem: name => data.delete(name),
    };
  }

  return { open, memory };
})();

if (typeof module !== "undefined") module.exports = Tracker;
