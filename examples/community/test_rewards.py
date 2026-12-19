import tempfile
import unittest
from contextlib import closing
from pathlib import Path

from rewards import award, open_ledger


def snapshot(db, **changes):
    fields = dict(session="Workshop", participant="A", role="member", eligible_seconds=1800)
    return award(db, **(fields | changes))


class RewardTests(unittest.TestCase):
    def setUp(self):
        self.db = open_ledger()
        self.addCleanup(self.db.close)

    def test_boundary(self):
        self.assertEqual(snapshot(self.db, eligible_seconds=1799), 0)
        self.assertEqual(snapshot(self.db), 10)

    def test_two_people_and_replayed_events(self):
        for name in ["A", "B"]:
            for seconds, expected in [(1800, 10), (1800, 0), (1500, 0), (3600, 0)]:
                self.assertEqual(snapshot(self.db, participant=name, eligible_seconds=seconds), expected)
        self.assertEqual(self.db.execute("SELECT SUM(points) FROM awards").fetchone(), (20,))

    def test_unknown_role_denied_even_after_threshold(self):
        for role in ["", "guest", "officer", "unknown"]:
            self.assertEqual(snapshot(self.db, role=role, eligible_seconds=7200), 0)
        self.assertEqual(snapshot(self.db), 10)

    def test_new_session(self):
        self.assertEqual(snapshot(self.db), 10)
        self.assertEqual(snapshot(self.db, session="Lab"), 10)

    def test_invalid_time_and_missing_ids(self):
        for fields in [{"session": ""}, {"participant": " "}, {"eligible_seconds": -1},
                       {"eligible_seconds": 1800.5}, {"eligible_seconds": True}]:
            with self.subTest(fields=fields), self.assertRaises(ValueError):
                snapshot(self.db, **fields)

    def test_replay_after_restart(self):
        with tempfile.TemporaryDirectory() as folder:
            file = Path(folder) / "sample.db"
            with closing(open_ledger(file)) as db:
                self.assertEqual(snapshot(db), 10)
            with closing(open_ledger(file)) as reopened:
                self.assertEqual(snapshot(reopened), 0)
