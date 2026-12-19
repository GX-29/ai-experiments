# Experiment notebook

[Project overview](../README.md) · [Measured changes](../RESULTS.md) · [Source data](../data/measurements.json)

## AI evaluation

| Question | Observation |
| --- | --- |
| [How stable are code generation results?](code.md) | Two scheduler submissions passed 23/25 and 6/25 checks. The second model passed 25/25 on a fresh attempt. |
| [How much source code should an assistant read?](context.md) | In one pair of runs on 15 files, compact retrieval used 60.9% fewer cumulative input tokens. Review still caught two mistakes. |
| [Does faster input processing predict faster generation?](gpu.md) | The ranking for 512-token generation reversed between two dates. The software build also changed. |
| [How do local models behave in a running application?](inference.md) | Three summaries retained four required facts each. Median response time was 3.44 seconds on one repeated prompt. |
| [Can a media workflow resume without changing completed work?](media.md) | All 57 asset hashes matched after resuming a 19-scene edit. Separate speech checks flagged a number for listening review. |
| [Can a model follow spatial constraints?](applications.md) | A building assistant requested clarification on steep terrain. A separate four-storey build completed all six stages. |

## Applied studies

| Project | What I checked | Evidence |
| --- | --- | --- |
| [Gym PR Tracker](gym-pr-tracker.md) | Did the records and photos survive the update? | [Offline migration demo](../examples/offline-tracker/) and iPhone observations |
| [Kevin AI Builder](kevin.md) | Could a finished build still have an unreachable roof? | A walk-through finding and a separate four-call model trace |
| [Documentary Studio](media.md) | Were 57 assets preserved when a 19-scene project resumed? | [Runnable file comparison](asset-check.md) with controlled changes |
| [Windows recovery](recovery.md) | Did the recovered copies match their source snapshots? | 6,729 matching checksum pairs and 2,346 restore entries |

## Running the file comparison

From the repository root, run `python tools/asset_check.py demo` for a controlled comparison involving an added file, a missing file and changed content. The [walkthrough](asset-check.md) explains how to interpret the output.

## Reading the evidence

I ran local trials and reviewed generated outputs, logs and test reports. ChatGPT and Codex assisted with experiment design, code, analysis and documentation. The project notes distinguish my requirements, testing and team responsibilities from AI-assisted implementation. The teaching examples use fictional data or aggregate results. The original academic submissions, private logs and personal records are excluded.

- **Recorded tests** include scheduler scores, source retrieval comparisons, a model conversion log and media checks.
- **Session observations** include performance figures transcribed from run summaries, configuration screens and visual inspections. A configured context limit alone says little about usable recall.
- **Limitations** appear alongside the results. Model identifiers follow local labels. These small trials do not establish a general ranking.

The repository contains curated measurements. Private conversations, personal directories, source recordings and model weights stay outside it.
