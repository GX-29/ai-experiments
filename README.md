# Engineering projects and applied AI

**Husain AlFadhli** · Kuwait · 2026  
[Interactive portfolio](https://husain-alfadhli.hkfaaf.chatgpt.site/#projects) · [Public CV](https://husain-alfadhli.hkfaaf.chatgpt.site/files/Husain_AlFadhli_CV.pdf) · [Results](RESULTS.md) · [Data](data/measurements.json)

I work in aviation personnel licensing and study electrical and electronics engineering in Kuwait. My projects explore how to check a result, from a piston moving through a four-stroke cycle to a warning that depends on which classes a student missed.

**Start here** · [Rotate a V12](https://husain-alfadhli.hkfaaf.chatgpt.site/v12.html) · [Try the attendance rule](examples/attendance/) · [Recalculate a GPU trade-off](examples/speech-gpu/)

## Selected projects

| Project | What I checked | Evidence |
| --- | --- | --- |
| [Student progress monitoring](examples/attendance/) | How can two students at 80% attendance need different warnings? | A per-course rule and synthetic examples based on my part of a team project |
| [Gym PR Tracker](studies/gym-pr-tracker.md) | Did an iPhone update preserve photos and logs offline? | [Offline migration demo](examples/offline-tracker/) and device observations |
| [Arabic speech and GPU memory](examples/speech-gpu/) | How much memory could be saved while retaining the transcripts? | One synthetic comparison used 7.69% less peak memory with 0.96% slower decoding |
| [VENTO V12](examples/vento-v12/) | How do twelve cylinders share a 720° cycle? | [Interactive cutaway](https://husain-alfadhli.hkfaaf.chatgpt.site/v12.html) with a firing sequence and geometry tests |
| [DeepSeek Harness](examples/harness/) | Which registered tools returned a positive check? | 137 out of 308 registrations and an offline example of a dropped connection |
| [Community automation](examples/community/) | What happens when a qualifying event arrives twice? | A simulated two-person session with replay and restart checks |
| [Kevin AI Builder](studies/kevin.md) | Could a finished build still have an unreachable roof? | A walk-through finding and a separate four-call model trace |
| [Documentary Studio](studies/media.md) | Were 57 assets preserved when a 19-scene project resumed? | [Runnable file comparison](studies/asset-check.md) with controlled changes |
| [Windows recovery](studies/recovery.md) | Did the recovered copies match their source snapshots? | 6,729 matching checksum pairs and 2,346 restore entries |

## A bug that passed 50 tests

An AI-generated ticket ledger passed all 50 checks in its original suite. During a follow-up audit, repeating a payment returned the expected answer, yet a different reservation stayed active past its expiry time.

The [Python example](tools/reservation_demo.py) recreates that failure with two reservations. Both implementations accept the first payment and reject the duplicate. Only one updates the other reservation.

| Implementation | Pay A | Repeat payment for A | State of overdue B |
| --- | --- | --- | --- |
| Return immediately on duplicate | Accepted | Rejected | Held |
| Expire overdue holds first | Accepted | Rejected | Expired |

[Read the original evaluation](studies/code.md) · [Inspect the regression tests](tests/test_examples.py)

## Experiment notebook

| Question | Observation |
| --- | --- |
| [How stable are code generation results?](studies/code.md) | Two scheduler submissions passed 23/25 and 6/25 checks. The second model passed 25/25 on a fresh attempt. |
| [How much source code should an assistant read?](studies/context.md) | In one pair of runs on 15 files, compact retrieval used 60.9% fewer cumulative input tokens. Review still caught two mistakes. |
| [Does faster input processing predict faster generation?](studies/gpu.md) | The ranking for 512-token generation reversed between two dates. The software build also changed. |
| [How do local models behave in a running application?](studies/inference.md) | Three summaries retained four required facts each. Median response time was 3.44 seconds on one repeated prompt. |
| [Can a media workflow resume without changing completed work?](studies/media.md) | All 57 asset hashes matched after resuming a 19-scene edit. Separate speech checks flagged a number for listening review. |
| [Can a model follow spatial constraints?](studies/applications.md) | A building assistant requested clarification on steep terrain. A separate four-storey build completed all six stages. |

## Run the checks

Use Python 3.10 or later from the repository root. The Python examples run offline with the standard library.

```sh
python tools/reservation_demo.py
python tools/asset_check.py demo
python tools/report.py --check
python -m unittest discover -s tests -v
python -m unittest discover -s examples/attendance
python -m unittest discover -s examples/community
python -m unittest discover -s examples/speech-gpu
python -m unittest discover -s examples/harness
```

The two browser projects can be opened directly from their folders. Node.js 18 or later runs their automated checks.

```sh
node --test examples/offline-tracker/tracker.test.js examples/vento-v12/engine.test.js
```

Run `python tools/report.py` to print the [calculated tables](RESULTS.md). The calculations use the [published measurements](data/measurements.json). The tests cover the report calculations, reservation example and file comparison. The historical model evaluations require their original environments and inputs.

## Evidence and scope

I ran local trials and reviewed generated outputs, logs and test reports. ChatGPT and Codex assisted with experiment design, code, analysis and documentation. The project notes distinguish my requirements, testing and team responsibilities from AI-assisted implementation. The teaching examples use fictional data or aggregate results. The original academic submissions, private logs and personal records are excluded.

- **Recorded tests** include scheduler scores, source retrieval comparisons, a model conversion log and media checks.
- **Session observations** include performance figures transcribed from run summaries, configuration screens and visual inspections. A configured context limit alone says little about usable recall.
- **Limitations** appear alongside each result. Model identifiers follow local labels. These small trials do not establish a general ranking.

The repository contains curated measurements. Private conversations, personal directories, source recordings and model weights stay outside it.
