# Gym PR Tracker · Opening saved records offline after an update

[Project index](../README.md) · [Try the storage example](../examples/offline-tracker/)

**November–December 2026 · iPhone web app**

Could I open my workout history at the gym after an app update, even with no network connection?

## The update I tested

I specified an English and Arabic workout tracker, requested staged releases and tested the app on my iPhone. Codex generated the application code, storage migrations and automated tests.

An interrupted service worker update could leave the phone running an older version. The repair made the app check for the approved update again after a restart. The release log recorded 63 passing automated checks for that fix.

On the phone, I logged personal records and cardio sessions and attached photos. **After the update, my saved records and photos were still available in airplane mode.** That result covers one phone and one installed release.

## Where testing stopped

A later cloud backup candidate recorded 76 passing checks. Its suite overlapped with the earlier 63 checks. Uploading a backup, restoring it on a clean device and confirming the result on the phone still need an end-to-end trial.

## How to repeat the device check

Record the browser, operating system and app version. Use fictional data on a test device.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Log a 40 kg bench press and a 12-minute cycling session. Attach a blue test image. | Both activities show the correct units and the image opens. |
| 2 | Interrupt an available update, close the app and reopen it online. | The app finds the approved update again. |
| 3 | Complete the update and confirm the new version. | Both entries remain in the history. |
| 4 | Close the app, enable airplane mode, turn off Wi-Fi and reopen it. | Both records and the full-size image open offline. |
| 5 | Reconnect and reload the history. | Each activity appears exactly once. |

The [browser example](../examples/offline-tracker/) illustrates a storage migration with invented data. The device test above also checks the update mechanism and offline restart.
