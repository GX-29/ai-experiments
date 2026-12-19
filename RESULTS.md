# Measured changes

[Experiment index](README.md) · [Data](data/measurements.json) · [Calculation](tools/report.py)

Percent changes use the first column as the baseline. Each row stands on its own.

## [Source retrieval](studies/context.md)

| Metric | Baseline | Compact | Change |
| --- | ---: | ---: | ---: |
| Cumulative input tokens | 130,487 | 51,068 | -60.9% |
| Peak input tokens | 21,552 | 11,187 | -48.1% |
| Sum of request durations (s) | 102.96 | 52.51 | -49.0% |
| Tool calls | 16 | 16 | +0.0% |

### Separate history selection trial

| Metric | Full | Selected | Change |
| --- | ---: | ---: | ---: |
| Cumulative input tokens | 54,014 | 54,795 | +1.4% |
| Tool calls | 16 | 11 | -31.2% |

## [Scheduler submissions](studies/code.md)

| Submission | Checks passed | Pass rate |
| --- | ---: | ---: |
| A first | 23/25 | 92.0% |
| B first | 6/25 | 24.0% |
| B retry | 25/25 | 100.0% |

## [Inference builds](studies/gpu.md)

This table covers 10 December. The [next build](studies/gpu.md) reversed the TG512 ranking on 11 December. PP measures prompt processing. TG measures generation. The number is the token count.

| Test | 13.0 (tokens/s) | 13.5 (tokens/s) | Change |
| --- | ---: | ---: | ---: |
| PP512 | 4,068.41 | 7,294.03 | +79.3% |
| PP4096 | 4,711.01 | 7,326.16 | +55.5% |
| TG128 | 154.16 | 164.69 | +6.8% |
| TG512 | 159.17 | 127.23 | -20.1% |

### Separate matrix workload

| Mode | TFLOPS | Relative to FP32 |
| --- | ---: | ---: |
| FP32 | 56.47 | 1.00× |
| TF32 | 138.03 | 2.44× |
| FP16 | 180.27 | 3.19× |
| BF16 | 185.32 | 3.28× |

## [Local sessions](studies/inference.md)

- Median time across 3 summaries of the same input was 3.44 s.
- 3/3 summaries retained all 4 required facts.
- A separate server session accepted 83.5% of draft tokens.

## [Media checks](studies/media.md)

- On resume, 57/57 asset hashes matched (100.0%).
- On a separate short, integrated loudness changed by +5.08 LU.
