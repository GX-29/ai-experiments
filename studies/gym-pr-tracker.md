# Gym PR Tracker · Reopening workout records offline

[Back to the experiment index](../README.md)

**November 2026** · Can someone check a previous personal record at the gym when the phone has no connection?

## What I tested

I defined the requirements for this personal project and used Codex to help build the first version of the web app. On an iPhone, I logged personal records and cardio sessions, added photos and reopened saved records offline.

That check established that I could read saved entries on the device I tested. Whether a photo would still load after closing the app and reopening it offline is a separate question.

## Proposed acceptance test

Use a test build on an iPhone with an empty workout history. The entries below are fictional. Record the build, iOS version and browser before starting.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | While online, log a bench press personal record of 40 kg and a 12-minute cycling session. | The history shows one entry for each activity with the correct units. |
| 2 | Add a test image of a blue square. Open it, then close the app. | The image is visible before closing. |
| 3 | Enable airplane mode, confirm Wi-Fi is off and reopen the app. | Both entries open and still show 40 kg and 12 minutes. |
| 4 | Open the saved image while offline. | The blue square opens at full size. |
| 5 | Reconnect and reload the history. | Each entry still appears exactly once. |

Record each result separately. If the entries open but the photo fails, report the image failure alongside the successful record check.
