"""Compare per-course attendance patterns with an identical overall percentage."""

from dataclasses import dataclass
from typing import Mapping


@dataclass(frozen=True)
class Review:
    attendance: float | None
    status: str
    reasons: tuple[str, ...]


def evaluate(
    sessions: Mapping[str, str],
    *,
    absence_limit: int = 3,
    advisor_note: bool = False,
) -> Review:
    """Each course contains an ordered sequence of P (present) and A (absent)."""
    if type(absence_limit) is not int or absence_limit < 2:
        raise ValueError("The limit must be an integer of at least two.")
    total = 0
    present = 0
    flagged = []
    for course, marks in sorted(sessions.items()):
        if not course.strip() or not isinstance(marks, str) or set(marks) - {"A", "P"}:
            raise ValueError("Use a named course and only P or A for recorded sessions.")
        total += len(marks)
        present += marks.count("P")
        missed = marks.count("A")
        if missed >= absence_limit - 1:
            flagged.append(f"{course} ({missed} missed)")

    # A single rule can apply to several courses. Count the reason only once.
    reasons = []
    if flagged:
        reasons.append("Course attendance: " + ", ".join(flagged))
    if advisor_note:
        reasons.append("Advisor follow-up requested")
    if reasons:
        status = "Caution" if len(reasons) == 1 else "Needs Support"
    else:
        status = "Stable" if total else "No records"
    return Review(present / total if total else None, status, tuple(reasons))


if __name__ == "__main__":
    for case, marks in [
        ("Split", {"Circuits": "PPPPA", "Signals": "PPPPA"}),
        ("Same course", {"Circuits": "PPPAA", "Signals": "PPPPP"}),
    ]:
        result = evaluate(marks)
        print(f"{case:<14} {result.attendance:.0%}  {result.status}")
        for reason in result.reasons:
            print(f"  {reason}")
