# When faster prompt processing coincides with slower generation

[Experiment index](../README.md) · [Measurement data](../data/measurements.json) · [Calculated changes](../RESULTS.md)

**10 December 2026 · NVIDIA RTX 4090, 24 GB**

I tested two local inference configurations and recorded prompt processing and token generation separately. A longer generation test reversed the apparent winner. This matters for a coding assistant that reads source files and then writes a substantial patch.

## Two llama.cpp configurations

Both run summaries identify the model as `Qwen4-35B-A3B UD-Q4_K_XL`. They record driver 617.42, Flash Attention, Q8_0 keys and values, 99 requested GPU layers and five repetitions. The column names are the CUDA labels used for each build. Rates are in tokens per second.

| Workload | 13.0 build | 13.5 build | Change |
| --- | ---: | ---: | ---: |
| Process 512 input tokens | 4,068.41 | 7,294.03 | +79.3% |
| Process 4,096 input tokens | 4,711.01 | 7,326.16 | +55.5% |
| Generate 128 tokens | 154.16 | 164.69 | +6.8% |
| Generate 512 tokens | 159.17 | 127.23 | −20.1% |

The second build processed both prompts faster. With 512 generated tokens, it fell behind by 31.94 tokens/s. A single combined score would obscure that trade-off.

These figures come from a saved run summary on a non-stock test system. Individual repetitions, binary equivalence and a matching weight fingerprint are unavailable. The comparison cannot isolate the effect of CUDA. The [single diagnostic run](inference.md) used a different setup, so its numbers stay separate.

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
