# Community voice rewards

A voice session reaches 30 minutes. The service sends the same update twice. Should the second delivery add another ten points?

The local example records a unique pair of **session and participant** in SQLite. A repeat delivery earns zero extra points, even after a restart. Each eligible participant gets a separate entry. Only the sample roles `member` and `moderator` qualify. The code has no power to promote anyone.

## Run locally

From this directory with Python 3.10 or later, using only the standard library, run

```sh
python rewards.py
python -m unittest -v
```

| Cumulative eligible seconds | Alpha earns | Bravo earns |
|---|---|---|
| 1,799 | 0 | 0 |
| 1,800 | 10 | 10 |
| 1,800 replayed | 0 | 0 |
| 1,810 | 0 | 0 |

## Project context

Husain set requirements for a Discord community, reserved officer decisions for manual review and took part in a two-person acceptance check. The check recorded a 10-point award for each participant after 1,800 eligible seconds. Codex implemented the original automation.

This AI-assisted reconstruction uses fictional roles and an illustrative one-award-per-session policy. It assumes a trusted source has already calculated eligible time and resolved roles. It runs locally with no Discord account, tokens, live events or member data. The tests cover the sample ledger, including replay after reopening a temporary database.
