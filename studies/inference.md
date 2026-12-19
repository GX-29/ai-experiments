# Local inference on an RTX 4090

[Experiment index](../README.md) · [Separate GPU experiments](gpu.md)

I tested how long a local model took to answer, checked which settings the runtime actually applied and investigated a failed model conversion. Model names below are labels from my local logs.

## 2 October 2026 · LM Studio summarisation

After one warm-up, I sent the same prompt three times in sequence. All three summaries retained the four required facts. This check covers one passage.

| Client measurement | Result |
| --- | ---: |
| Median time to first streamed update | 104 ms |
| Median time to complete response | 3.44 s |
| Shortest to longest response time | 3.436–3.523 s |
| Median completion tokens per second of total request time | 47.43 |

The first update could contain reasoning. Total time includes prompt processing, and completion tokens include reasoning. The recorded usage example counted 132 reasoning tokens among 163 completion tokens.

I used `qwen/qwen3.8-27b` with an 8,192-token context, Flash Attention and a Q4_0 key/value cache.

## 14 October 2026 · Recovering a failed GGUF export

Transformers 4.57.6 failed to load `TokenizersBackend` for `Deckard-Pro-Writer-BF16`. With 5.19.0, I checked the local configuration, encoded a short test string and exported the vocabulary separately. I then converted two Safetensors shards using llama.cpp with `--outtype bf16 --no-mtp`.

The converter exited successfully and produced a **16.69 GiB GGUF file with 427 tensors**. Tokenizer regex and RoPE warnings remained. Output equivalence is unverified.

## 20 October 2026 · Model loading

A local inventory listed seven models. Loading a Nemotron model with an 8,192-token context and maximum GPU offload took 30.85 seconds. LM Studio then showed the model as idle. This trial measured loading only.

## 7 November 2026 · Checking effective settings in AI Forge

The default REST load produced a 16,128-token context and F16 cache. I applied per-task SDK overrides, leaving saved preferences unchanged. The runtime reported a 65,536-token context, Q8_0 keys and values, an F16 multi-token prediction (MTP) cache and 66 of 66 layers on the GPU.

| Live request | Input tokens | Completion tokens |
| --- | ---: | ---: |
| Claim binding | 4,146 | 877 |
| Source review | 4,525 | 1,023 |

Both requests completed. The source review returned a `BLOCKED` verdict. The longest input exercised only 4,525 tokens. The 23,625 MiB sampled peak includes all GPU activity.

## 10 December 2026 · Prompt processing and generation

I ran one diagnostic repetition on `Qwen4-35B-A3B UD-Q4_K_XL` using llama.cpp build 13121.

```sh
llama-bench -m "$MODEL" -ngl 99 -fa on -ctk q8_0 -ctv q8_0 -p 512 -n 128 -r 1 -v
```

| Phase | Tokens/s |
| --- | ---: |
| Process 512 prompt tokens | 234.83 |
| Generate 128 tokens | 12.25 |

The 33.74 GiB model exceeded the GPU's 24 GiB capacity. The log reported 42 of 42 layers offloaded, a 22,724 MiB GPU model buffer and additional CPU-mapped buffers. One run cannot establish variability.

**Separate Unsloth Studio observation.** A live server on build 13099 with a configured 194,816-token window and speculative decoding accepted 1,555 of 1,862 draft tokens (83.5%) and generated 84–87 tokens/s in a single stream. The build and workload differed, so these observations cannot establish a speedup.

## 19 December 2026 · A long session in Unsloth Studio

The interface for a local Muse Glimmer 1.5 30B UD-Q4_K_XL session displayed 39 tokens/s, a 62% cache hit rate, a 217K token figure and 51% context use. The screen alone cannot establish the length of a single input, retrieval accuracy or whether DFlash was active. I treat this as an interface observation.
