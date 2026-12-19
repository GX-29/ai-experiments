# Gym PR Tracker · Offline update test

Can a workout survive an interrupted update without losing its machine references or duplicating sets?

Open `index.html` alongside `tracker.js` in a browser. Both files work locally without a network connection or third-party scripts.

1. **Stage update** converts the sample workout to a second storage format and verifies the copy. Version 1 remains active.
2. **Restart offline** reopens the store, compares each record with the original and switches the active version.
3. **Restart again** checks that all three sets stay intact. **Reset sample** restores the starting state.

The simulation uses browser storage or a clearly marked in-memory fallback. The machine icons represent saved image references. No photos are uploaded or stored. A simulated restart reopens the data store within the page.

## Automated checks

From this directory with Node.js 18 or later, run

```sh
node --test tracker.test.js
```

The suite checks interrupted activation, duplicate records, changed image references, storage quota errors and isolated resets.

## Project context

Husain defined requirements for bilingual workout logging and tested an iPhone upgrade. He confirmed that workout records and photos remained accessible in Airplane Mode. Codex implemented the original application.

This AI-assisted reconstruction uses invented sets and a small, versioned storage model. It demonstrates one acceptance criterion. It does not test the production service worker, real photo files or cloud backup.
