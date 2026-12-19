# Arabic dialogue under a GPU memory limit

**October 2026 · Local speech evaluation**

[Run the analysis](analyze.py) · [Check the tests](test_speech_gpu.py)

Speech recognition, dialogue generation and voice synthesis shared one GPU. I wanted to know how much memory we could free while preserving Arabic responses and keeping the conversation responsive. The revised pipeline moved unused vision processing off the GPU and reclaimed idle caches.

## Measured trade-off

One paired synthetic comparison recorded **1.399 GiB less peak memory** at a cost of **0.740 fewer decoded tokens per second**.

| Metric | Baseline | Revised | Relative change |
| --- | ---: | ---: | ---: |
| Peak GPU memory | 18.188 GiB | 16.789 GiB | −7.69% |
| Decode throughput | 77.295 tokens/s | 76.555 tokens/s | −0.96% |

The calculation uses the published precision and divides the change by the baseline. Both changes happened together, so this comparison cannot isolate their individual effects. Decode throughput measures generation speed. A listener also waits for recognition, synthesis and audio playback.

## What reached the listener?

- Six recognition samples produced matching transcripts and word error rates across configurations. A repeated mistake would also match.
- A later microphone trial completed playback on 23 of 23 turns. Among 20 first attempts, two responses clearly missed the context and one still required audio review. The two counts answer different questions.
- A follow-up test would alternate configurations, fix the model and input set, record time to first audio, and score Gulf Arabic responses against reference text and listener judgments.

## Reproduce the calculations

From this directory, with Python 3.10 or newer and no packages installed, run

```sh
python analyze.py
python -m unittest discover -v
```

The first section recomputes the table from recorded aggregates. The second uses a new, invented Arabic example. A request for door seven becomes a request for door nine. One substitution in four words gives a 25% word error rate even if both runs produce the same wrong number. The scorer splits on whitespace and preserves spelling, punctuation and diacritics. This example is independent of the six historical samples.

## Contribution and evidence

I specified Arabic quality, fallback behavior and response speed, requested the comparison and reviewed dialogue behavior. AI assistants implemented the wrappers and benchmark around third-party models and helped prepare this analysis. The historical figures come from the paired benchmark summaries and a separate microphone trial log. The public example requires no recordings or model files. It reproduces the arithmetic only.
