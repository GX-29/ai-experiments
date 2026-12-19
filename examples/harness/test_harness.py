from unittest import TestCase
from unittest.mock import Mock

from check import OTHER_OUTCOMES, PROVIDERS, Observation, coverage, read_context


class CoverageTests(TestCase):
    def test_historical_totals(self):
        self.assertEqual(coverage(PROVIDERS, OTHER_OUTCOMES), (137, 308))
        self.assertEqual(sum(OTHER_OUTCOMES.values()), 171)

    def test_missing_or_overlapping_categories(self):
        for count in (170, 172):
            with self.subTest(count=count), self.assertRaises(ValueError):
                coverage(PROVIDERS, {"other": count})

    def test_bad_provider_counts(self):
        for counts in ((3, 2), (0, 0), (-1, 5)):
            with self.subTest(counts=counts), self.assertRaises(ValueError):
                coverage({"sample": counts}, {})


class AdapterTests(TestCase):
    def test_context_changes_and_reconnect(self):
        provider = Mock(side_effect=[
            {"active_context": 139_008},
            {"active_context": 127_744},
            ConnectionError(),
            {"configured_maximum": 262_144},
            {"active_context": 170_240},
        ])
        expected = [
            Observation("available", 139_008),
            Observation("available", 127_744),
            Observation("offline"),
            Observation("invalid"),
            Observation("available", 170_240),
        ]
        self.assertEqual([read_context(provider) for _ in expected], expected)

    def test_active_context_takes_precedence(self):
        provider = Mock(return_value={"configured_maximum": 262_144, "active_context": 127_744})
        self.assertEqual(read_context(provider), Observation("available", 127_744))

    def test_bad_token_counts(self):
        for value in (None, True, -1, 0, "128", 12.5):
            with self.subTest(value=value):
                provider = Mock(return_value={"active_context": value})
                self.assertEqual(read_context(provider), Observation("invalid"))

    def test_timeout_has_no_capacity(self):
        self.assertEqual(read_context(Mock(side_effect=TimeoutError)), Observation("offline"))
