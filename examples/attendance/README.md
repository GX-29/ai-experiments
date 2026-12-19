# Same attendance, different warning

Two students attend eight of ten classes. Why should only one receive an attendance warning?

| Synthetic case | Circuits | Signals | Overall | Result |
|---|---|---|---|---|
| Split absences | 4/5 | 4/5 | 80% | Stable |
| Same course | 3/5 | 5/5 | 80% | Caution |

An early check pooled absences across courses. Counting **within each course** flags the second case one absence before the three-absence limit. The overall percentage still counts all sessions. A second, independent reason such as an advisor note changes the result to *Needs Support*.

## Run locally

From this directory with Python 3.10 or later, using only the standard library, run

```sh
python attendance.py
python -m unittest -v
```

## Project context

Husain contributed alerts, progress reports and the dashboard to a three-person academic project. He corrected the pooled count and documented the two 80% cases.

This AI-assisted reconstruction demonstrates two rules with invented records. The team application included additional checks for grades, submissions and workload. Its source and student data remain private. The sample thresholds illustrate a software test and carry no institutional authority.
