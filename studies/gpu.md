# Comparing prompt processing and generation on an RTX 4090

[Experiment index](../README.md) · [10 December data](../data/measurements.json) · [Calculated changes](../RESULTS.md)

**10–11 December 2026 · NVIDIA RTX 4090, 24 GB**

On 10 December, the configuration labelled 13.5 handled long prompts faster but generated a 512-token response more slowly. On 11 December, it led on both measures. The build changed between those dates, so the logs cannot isolate the effect of the CUDA runtime.

## What the logs show

Rates are in tokens per second. Each percentage compares the second configuration with the first on the same day.

| Date | llama.cpp build | Workload | 13.0 | 13.5 | Change |
| --- | --- | --- | ---: | ---: | ---: |
| 10 Dec | `7c2e69172` | Process 512 input tokens | 4,068.41 | 7,294.03 | +79.3% |
| 10 Dec | `7c2e69172` | Process 4,096 input tokens | 4,711.01 | 7,326.16 | +55.5% |
| 10 Dec | `7c2e69172` | Generate 128 tokens | 154.16 | 164.69 | +6.8% |
| 10 Dec | `7c2e69172` | Generate 512 tokens | 159.17 | 127.23 | −20.1% |
| 11 Dec | `274bb18ba` | Process 4,096 input tokens | 4,431.75 | 7,591.74 | +71.3% |
| 11 Dec | `274bb18ba` | Generate 512 tokens | 167.04 | 177.11 | +6.0% |

The 10 December summaries identify `Qwen4-35B-A3B UD-Q4_K_XL`, driver 617.42, Flash Attention, Q8_0 keys and values, 99 requested GPU layers and five repetitions. The 11 December rows show the two workloads available for comparison in the review notes.

The labels come from local folders. The records cannot verify every loaded library, identical model bytes or who ran each test. A [separate diagnostic run](inference.md) used different settings.

## Matrix throughput in PyTorch

A separate run used PyTorch 2.11.0+cu128 with CUDA 12.8. The square matrix dimension was 8,192. The run used 10 warm-ups and 50 measured iterations.

| Arithmetic mode | TFLOPS |
| --- | ---: |
| FP32 | 56.47 |
| TF32 | 138.03 |
| FP16 | 180.27 |
| BF16 | 185.32 |

BF16 had the highest observed throughput in this matrix operation. There was no numerical error test, language task or accuracy measurement in this run. Choosing a precision for deployment also requires a quality test on the intended task.

## How I would repeat the comparison

Pin the model bytes and the source revision, alternate the build order, and record each repetition, GPU clocks, temperature and memory placement. Report the median and spread for each workload alongside a fixed answer-quality test.
