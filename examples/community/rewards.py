"""A local reward ledger for synthetic snapshots of eligible voice time."""

import sqlite3
from contextlib import closing

MIN_SECONDS = 30 * 60
AWARD = 10
ELIGIBLE_ROLES = frozenset({"member", "moderator"})


def open_ledger(path=":memory:"):
    db = sqlite3.connect(path)
    db.execute("""
        CREATE TABLE IF NOT EXISTS awards (
            session TEXT NOT NULL,
            participant TEXT NOT NULL,
            points INTEGER NOT NULL,
            PRIMARY KEY (session, participant)
        )
    """)
    return db


def award(db, *, session, participant, role, eligible_seconds):
    """Return newly credited points for a trusted, cumulative time snapshot."""
    if not session.strip() or not participant.strip():
        raise ValueError("A session and a participant are required.")
    if type(eligible_seconds) is not int or eligible_seconds < 0:
        raise ValueError("Eligible time must be a nonnegative whole number of seconds.")
    if role not in ELIGIBLE_ROLES or eligible_seconds < MIN_SECONDS:
        return 0
    # Enforce the one-award rule in storage, including after a restart.
    with db:
        row = db.execute(
            """INSERT INTO awards (session, participant, points) VALUES (?, ?, ?)
               ON CONFLICT (session, participant) DO NOTHING""",
            (session, participant, AWARD),
        )
    return row.rowcount * AWARD


if __name__ == "__main__":
    with closing(open_ledger()) as ledger:
        print("Eligible time     Participant    New points")
        for seconds in (1799, 1800, 1800, 1810):
            for name in ("Alpha", "Bravo"):
                points = award(ledger, session="Demo", participant=name,
                               role="member", eligible_seconds=seconds)
                print(f"{seconds:>4}s             {name:<12}   {points:>2}")
