# How much source code does a coding assistant need?

[Back to the experiment index](../README.md)

**Reviewed 11 September 2026 (UTC)** · Four paired observations and one editing trial

In one read-only investigation, a coding assistant used **60.9% fewer cumulative prompt tokens** with compact search results and access to individual Python definitions. In a separate comparison, the run with fewer tool calls cited code it had never read in full. These studies examine both the cost of retrieving code and the accuracy of the resulting explanations.

## Reading the results

Each comparison covers one run per approach. Cumulative prompt tokens count all input sent across model requests, including repeated history. Peak prompt size measures the largest single request. The comparisons used different tasks across studies. Cache state, sampling and effective server settings could vary, so the figures describe these runs only.

## 1. Compact search and Python definitions

Both runs used the same model identifier and 15 frozen Python files. The task was to trace what happens when a previously read file changes before a saved task resumes. The baseline relied on searches and line ranges. The second run could also retrieve individual definitions and used that option six times.

| Measure | Baseline | Compact search and definitions |
| --- | ---: | ---: |
| Cumulative prompt tokens | 130,487 | 51,068 |
| Peak prompt tokens | 21,552 | 11,187 |
| Sum of model request durations | 102.96 s | 52.51 s |
| Model requests | 10 | 8 |
| Successful tool calls | 16 of 16 | 16 of 16 |
| Unique lines read, excluding search previews | 487 | 216 |

Request durations exclude time outside the model calls. The second answer correctly traced the main behavior. Source review caught two errors in the details. The interactive menu continues after a handled error, while the command-line subcommand exits. The proposal lookup checks for any existing task record regardless of approval status.

## 2. Retaining reasoning across tool calls

Two runs addressed three targeted questions. Discarding prior reasoning text used 11,565 cumulative prompt tokens. Retaining it within the turn used 16,246, with no observed improvement on those questions. The runs chose different tools before either had any reasoning history to reuse. That early divergence limits how much of the increase can be attributed to retention.

## 3. Selecting evidence from the conversation

On a separate task, the assistant made 16 tool calls with full conversation history and 11 with selected evidence. Cumulative prompt tokens rose by 781, from 54,014 to 54,795. The second answer named two nonexistent functions and cited three line ranges it had not fully inspected. The review recommended keeping evidence selection experimental.

## 4. Checking claims against cited lines

An earlier run examining how edits are applied and undone remained blocked after three drafts. A later run on the same primary source passed citation checks on its first draft. Review confirmed the explanation of how the application distinguishes a stale edit from an undo conflict. Different retrieval paths and completion outcomes preclude a like-for-like speed comparison.

## 5. Reusing evidence for an approved edit

In a synthetic order calculation, the proposal reused three recorded reads covering 27 lines without reopening the files. It changed `return unit_price` to `return unit_price * quantity`. The file stayed unchanged until approval. After application and verification, undo restored the original bytes exactly. The review checked the patch and file contents. The trial did not execute the calculation or run behavioral tests.
