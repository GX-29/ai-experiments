"""Recompute a historical GPU comparison and score an independent Arabic example."""

from dataclasses import dataclass
from decimal import Decimal


@dataclass(frozen=True)
class Reading:
    peak_gib: Decimal
    decode_tps: Decimal


# Rounded measurements from one paired synthetic trial in October 2026.
BASELINE = Reading(Decimal("18.188"), Decimal("77.295"))
REVISED = Reading(Decimal("16.789"), Decimal("76.555"))


def percent_change(before: Decimal, after: Decimal) -> Decimal:
    """Return the signed change relative to the earlier measurement."""
    if not before.is_finite() or before <= 0:
        raise ValueError("Expected a positive, finite baseline")
    if not after.is_finite() or after < 0:
        raise ValueError("Expected a nonnegative, finite result")
    return (after - before) * 100 / before


def word_errors(reference: str, transcript: str) -> tuple[int, int]:
    """Return the minimum word edits and reference length. Preserve Arabic spelling."""
    expected, observed = reference.split(), transcript.split()
    if not expected:
        raise ValueError("Word error rate needs a reference containing words")
    costs = list(range(len(observed) + 1))
    for i, target in enumerate(expected, 1):
        previous, costs = costs, [i]
        for j, actual in enumerate(observed, 1):
            costs.append(min(
                previous[j] + 1,                    # Deletion
                costs[j - 1] + 1,                   # Insertion
                previous[j - 1] + (target != actual),  # Substitution
            ))
    return costs[-1], len(expected)


def main() -> None:
    print("Historical synthetic comparison | October 2026")
    for label, before, after in (
        ("Peak GPU memory (GiB)", BASELINE.peak_gib, REVISED.peak_gib),
        ("Decode (tokens/s)", BASELINE.decode_tps, REVISED.decode_tps),
    ):
        print(f"{label:22} {before} -> {after}   {after - before:+.3f}"
              f"   ({percent_change(before, after):+.2f}%)")

    # This invented pair demonstrates why matching outputs can share an error.
    reference = "افتح الباب رقم سبعة"
    transcript = "افتح الباب رقم تسعة"
    edits, words = word_errors(reference, transcript)
    print("\nStandalone Arabic fixture | invented text, no model or audio")
    print(f"Reference:  {reference}\nTranscript: {transcript}")
    print(f"Word error rate: {edits}/{words} = {edits / words:.0%}")


if __name__ == "__main__":
    main()
