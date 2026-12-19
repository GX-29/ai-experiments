"""Recalculate published comparisons from the curated measurements, offline."""

import argparse
import json
import math
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "measurements.json"
OUTPUT = ROOT / "RESULTS.md"


def change(before, after):
    """Relative change for non-negative quantities with a positive baseline."""
    if not (math.isfinite(before) and math.isfinite(after) and before > 0 and after >= 0):
        raise ValueError("Expected a positive baseline and a non-negative result")
    return f"{100 * (after / before - 1):+.1f}%"


def ratio(numerator, denominator):
    if not (isinstance(numerator, int) and isinstance(denominator, int)
            and 0 <= numerator <= denominator and denominator > 0):
        raise ValueError("Counts must fall within the total")
    return f"{100 * numerator / denominator:.1f}%"


def render(data):
    r = data["retrieval"]
    s = data["selection"]
    task = data["scheduler"]
    times = data["summary"]["wall_seconds_sorted"]
    facts = data["summary"]["facts_retained"]
    required = data["summary"]["required_facts"]
    if len(times) != len(facts) or any(t <= 0 or not math.isfinite(t) for t in times):
        raise ValueError("Each summary needs a duration and a fact count")
    for observed in facts:
        ratio(observed, required)
    b = data["builds"]["tokens_per_second"]
    media = data["media"]
    total = sum(media[k] for k in ("images", "clips", "narration"))
    draft = data["server"]
    rows = [
        "# Measured changes",
        "",
        "[Experiment index](README.md) · [Data](data/measurements.json) · [Calculation](tools/report.py)",
        "",
        "Percent changes use the first column as the baseline. Each row stands on its own.",
        "",
        "## [Source retrieval](studies/context.md)",
        "",
        "| Metric | Baseline | Compact | Change |",
        "| --- | ---: | ---: | ---: |",
    ]
    for key, label in (("tokens", "Cumulative input tokens"), ("peak", "Peak input tokens"),
                       ("request_seconds", "Sum of request durations (s)"), ("calls", "Tool calls")):
        x, y = r["baseline"][key], r["compact"][key]
        rows.append(f"| {label} | {x:,} | {y:,} | {change(x, y)} |")
    rows += ["", "### Separate history selection trial", "",
             "| Metric | Full | Selected | Change |", "| --- | ---: | ---: | ---: |"]
    for key, label in (("tokens", "Cumulative input tokens"), ("calls", "Tool calls")):
        x, y = s["full"][key], s["selected"][key]
        rows.append(f"| {label} | {x:,} | {y:,} | {change(x, y)} |")
    rows += ["", "## [Scheduler submissions](studies/code.md)", "",
             "| Submission | Checks passed | Pass rate |", "| --- | ---: | ---: |"]
    for name, count in task["passed"].items():
        n = task["checks"]
        rows.append(f"| {name} | {count}/{n} | {ratio(count, n)} |")
    rows += ["", "## [Inference builds](studies/gpu.md)", "",
             "This table covers 10 December. The [next build](studies/gpu.md) reversed the TG512 ranking on 11 December. PP measures prompt processing. TG measures generation. The number is the token count.",
             "", "| Test | 13.0 (tokens/s) | 13.5 (tokens/s) | Change |", "| --- | ---: | ---: | ---: |"]
    for key in ("PP512", "PP4096", "TG128", "TG512"):
        x, y = b["13.0"][key], b["13.5"][key]
        rows.append(f"| {key} | {x:,.2f} | {y:,.2f} | {change(x, y)} |")
    rows += ["", "### Separate matrix workload", "",
             "| Mode | TFLOPS | Relative to FP32 |", "| --- | ---: | ---: |"]
    rates = data["matrix"]["tflops"]
    for mode, value in rates.items():
        rows.append(f"| {mode} | {value:.2f} | {value / rates['FP32']:.2f}× |")
    rows += ["", "## [Local sessions](studies/inference.md)", "",
             f"- Median time across {len(times)} summaries of the same input was {median(times):.2f} s.",
             f"- {facts.count(required)}/{len(facts)} summaries retained all {required} required facts.",
             f"- A separate server session accepted {ratio(draft['accepted'], draft['drafts'])} of draft tokens.",
             "", "## [Media checks](studies/media.md)", "",
             f"- On resume, {media['unchanged']}/{total} asset hashes matched ({ratio(media['unchanged'], total)}).",
             f"- On a separate short, integrated loudness changed by {media['final_lufs'] - media['initial_lufs']:+.2f} LU.",
             ""]
    return "\n".join(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="compare with the saved report")
    args = parser.parse_args()
    report = render(json.loads(DATA.read_text(encoding="utf-8")))
    if args.check:
        if report != OUTPUT.read_text(encoding="utf-8"):
            raise SystemExit("Measurements and RESULTS.md differ.")
        print("RESULTS.md matches the recorded data.")
    else:
        print(report, end="")


if __name__ == "__main__":
    main()
