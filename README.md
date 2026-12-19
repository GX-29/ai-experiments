# Engineering projects and applied AI

[**Husain AlFadhli**](profile/README.md) · [Portfolio](https://husain-alfadhli.hkfaaf.chatgpt.site/) · [CV (PDF)](https://husain-alfadhli.hkfaaf.chatgpt.site/files/Husain_AlFadhli_CV.pdf) · [Experiment notebook](studies/) · [Results](RESULTS.md)

I work in aviation personnel licensing and study electrical and electronics engineering in Kuwait. Here I document how I check an engineering model, compare AI systems and test software when the obvious answer looks right.

[![VENTO V12. A 60-degree engine with a twelve-event firing order over 720 degrees.](assets/vento.svg)](https://husain-alfadhli.hkfaaf.chatgpt.site/v12)

[**Run VENTO V12**](https://husain-alfadhli.hkfaaf.chatgpt.site/v12) · [العرض بالعربي](https://husain-alfadhli.hkfaaf.chatgpt.site/v12.html?lang=ar) · [Mechanism and controls](examples/vento-v12/) · [Geometry tests](examples/vento-v12/engine.test.js)

Select **Cylinder 1**, then **Next spark**. Watch the crank rotate 60° as cylinder 12 fires. The model calculates piston position at each angle so you can also turn the crank backwards and inspect the linkage.

## Seven runnable projects

| Project | What to look for | Evidence |
| --- | --- | --- |
| [VENTO V12](examples/vento-v12/) | Does each rod keep its length throughout a full cycle? | Interactive mechanical model · Three.js |
| [Motor vibration and RC filters](examples/signals/) | What changes when a 310 Hz tone is added to the same noisy signal? | FFT and filter response · JavaScript |
| [Arabic speech on one GPU](examples/speech-gpu/) | One synthetic trial used 7.69% less peak memory with a 0.96% drop in decoding speed. | Recorded comparison and word error example · Python |
| [University progress dashboard](examples/attendance/) | Two students have 80% attendance. Only one needs a warning. | Per-course rule with fictional records · Python |
| [Gym PR Tracker](examples/offline-tracker/) | Can an interrupted update preserve every set and image reference? | Browser demo and [iPhone test](studies/gym-pr-tracker.md) · JavaScript |
| [DeepSeek Harness](examples/harness/) | 137 of 308 registered tools returned a positive check. What happens when the connection drops? | Coverage calculation and simulated outage · Python |
| [Community automation](examples/community/) | Can a replayed event award points twice after a restart? | Two-person session simulation · Python and SQLite |

## A bug that passed 50 tests

An AI-generated ticket ledger passed its original suite. A follow-up audit caught a missed case. Repeating a payment correctly returned a rejection, but a different customer's reservation stayed active past its expiry time.

| Implementation | Pay A | Repeat payment for A | Overdue reservation B |
| --- | --- | --- | --- |
| Return immediately on duplicate | Accepted | Rejected | Held |
| Expire overdue holds first | Accepted | Rejected | Expired |

[Read the study](studies/code.md) · [Try the minimal example](tools/reservation_demo.py) · [Inspect the regression tests](tests/test_examples.py)

## Verify locally

From the repository root, use Python 3.10+ and Node.js 18+. No package installation, API keys, network connection or GPU are required.

```sh
python tools/check.py
```

This checks the documentation links within the repository, compares the [published calculations](RESULTS.md) with the [measurements](data/measurements.json) and runs both test suites. To try individual examples, open a project above or run any of these commands separately.

```sh
node examples/signals/signals.js
python examples/attendance/attendance.py
python examples/speech-gpu/analyze.py
python tools/reservation_demo.py
python tools/asset_check.py demo
```

## How to interpret the results

The [notebook](studies/) covers model evaluation, GPU performance, file recovery and application testing. I describe my requirements, academic contributions and device checks alongside the work assisted by ChatGPT and Codex. Public examples use fictional inputs or aggregate data. Local checks reproduce the calculations and examples. Repeating the original model trials would require the original environments and inputs.
