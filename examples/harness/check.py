"""Check aggregate tool coverage and demonstrate a changing context provider."""

from collections.abc import Callable, Mapping
from dataclasses import dataclass
from typing import Optional


# December 2026 summary counts, grouped by provider and by outcome.
PROVIDERS = {"REA": (120, 285), "Studio": (17, 23)}
OTHER_OUTCOMES = {
    "No positive test recorded": 157,
    "Unavailable for the sample": 13,
    "Input validation only": 1,
}


def coverage(providers: Mapping[str, tuple[int, int]],
             other: Mapping[str, int]) -> tuple[int, int]:
    """Reconcile disjoint outcome groups with the number of registrations."""
    passed = registered = 0
    for name, (positive, total) in providers.items():
        if not 0 <= positive <= total:
            raise ValueError(f"Invalid registration counts for {name}")
        passed += positive
        registered += total
    if registered == 0 or any(count < 0 for count in other.values()):
        raise ValueError("Check registration and outcome counts")
    if passed + sum(other.values()) != registered:
        raise ValueError("Outcome counts do not reconcile with registrations")
    return passed, registered


@dataclass(frozen=True)
class Observation:
    status: str
    tokens: Optional[int] = None


def read_context(provider: Callable[[], Mapping[str, object]]) -> Observation:
    """Read the effective context on each call. Never reuse an old capacity."""
    try:
        tokens = provider().get("active_context")
    except (ConnectionError, TimeoutError):
        return Observation("offline")
    if type(tokens) is not int or tokens <= 0:
        return Observation("invalid")
    return Observation("available", tokens)


def main() -> None:
    positive, total = coverage(PROVIDERS, OTHER_OUTCOMES)
    print("Historical tool checks | December 2026")
    for name, (passed, count) in PROVIDERS.items():
        print(f"{name}: {passed}/{count} positive")
    print(f"Combined coverage: {positive}/{total} ({positive / total:.1%})")
    for outcome, count in OTHER_OUTCOMES.items():
        print(f"  {outcome}: {count}")

    print("\nMock provider | illustrative order, separate from the historical counts")
    events = iter([139_008, 127_744, ConnectionError(), None, 170_240])

    def fake_studio() -> dict:
        value = next(events)
        if isinstance(value, ConnectionError):
            raise value
        return {"configured_maximum": 262_144, "active_context": value}

    for step in range(1, 6):
        result = read_context(fake_studio)
        print(f"{step}. {result.status:10} {result.tokens or 'unknown'}")


if __name__ == "__main__":
    main()
