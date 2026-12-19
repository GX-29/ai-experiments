"""A newly written illustration of the ledger bug, using synthetic reservations.

Run with Python 3.10+. No original benchmark implementation is included.
"""

from dataclasses import dataclass


@dataclass
class Reservation:
    state: str
    expires_at: int


def capture(ledger, target, now, *, early_return):
    """Time advances on every request, including a duplicate capture."""
    if early_return and ledger[target].state == "paid":
        return False  # Reproduces the missed state update.

    for item in ledger.values():
        if item.state == "held" and now >= item.expires_at:
            item.state = "expired"
    if ledger[target].state != "held":
        return False
    ledger[target].state = "paid"
    return True


def example(early_return):
    ledger = {"A": Reservation("held", 20), "B": Reservation("held", 5)}
    first = capture(ledger, "A", 1, early_return=early_return)
    repeated = capture(ledger, "A", 9, early_return=early_return)
    return first, repeated, ledger["A"].state, ledger["B"].state


if __name__ == "__main__":
    print("time 1: pay A   |   time 5: B expires   |   time 9: repeat payment A")
    for early in (True, False):
        first, repeated, a, b = example(early)
        print(f"{'Early return' if early else 'Expire first':12}   "
              f"payments = {first}, {repeated}   A = {a}   B = {b}")
