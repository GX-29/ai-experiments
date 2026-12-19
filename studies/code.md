# Evaluating AI-generated Python code

[All experiments](../README.md) · October 2026

What can a test score hide? In one exercise, a single initialization error blocked all 25 checks. In another, a submission passed all 50 tests and still mishandled expired ticket reservations.

I compared generated Python submissions using the task prompts, scoring records and follow-up checks. AI tools helped prepare the exercises and evaluate the outputs. Each version tested a different problem, so the scores cannot measure progress across versions.

## V2 · Video production scheduler

**16 October 2026.** Two local models received the same prompt for a single Python 3.11 file using only the standard library. The scheduler had to respect job dependencies and resource limits, manage retries and cancellations, and restore saved state. The prompt required a chain of 3,000 jobs to work without a recursion error.

The evaluator awarded four points for each of 25 checks. The table keeps both first submissions visible alongside the fresh generation from Model B.

| Model | Submission | Checks passed | Points |
| --- | --- | ---: | ---: |
| A | First | 23/25 | 92/100 |
| B | First | 6/25 | 24/100 |
| B | Second generation | 25/25 | 100/100 |

The second Model B submission also passed 10 unscored checks for invalid saved states. Three submissions are too few to establish a reliable model ranking or explain the change in Model B’s score. The recorded test runtime measures the evaluator’s work. Generation speed was unmeasured.

## V1 · Job queue

**16 October 2026.** Both Python files compiled. Creating a queue with one valid job triggered an `AttributeError` because the constructor checked for cycles before assigning `self._definitions`. That one error blocked all 25 independent checks. A separate suite supplied with the generated code recorded 15 passes, one failure and 36 errors.

## V3 · Ticketing ledger

**16 October 2026.** A fictional ticketing service needed a replacement Python ledger. The submission passed 50/50 tests across API compatibility, inventory, payments, saved-state replay and concurrency.

A separate audit found a missed case. Repeating a completed payment correctly returned `False`, but the ledger left another overdue reservation marked `held`. The specification required that reservation to become `expired`. A regression test should check both the return value and the state of the second reservation.

[Run a new minimal example](../tools/reservation_demo.py) that shows how a duplicate payment can mask the stale reservation.

## Earlier exercise · Recovering jobs after a restart

**10 October 2026.** A generated job-store report claimed 15 passing tests for persistence, duplicate submissions and recovery. Its table lists just 13 behaviors. It also flags a risk when multiple processes share one file. Without an independent run log, the claimed total remains unverified.
