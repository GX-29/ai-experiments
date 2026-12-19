from decimal import Decimal
from unittest import TestCase

from analyze import BASELINE, REVISED, percent_change, word_errors


class BenchmarkTests(TestCase):
    def test_peak_memory(self):
        self.assertEqual(BASELINE.peak_gib - REVISED.peak_gib, Decimal("1.399"))
        change = percent_change(BASELINE.peak_gib, REVISED.peak_gib)
        self.assertEqual(round(change, 2), Decimal("-7.69"))

    def test_decode_throughput(self):
        change = percent_change(BASELINE.decode_tps, REVISED.decode_tps)
        self.assertEqual(round(change, 2), Decimal("-0.96"))

    def test_change_uses_original_baseline(self):
        self.assertEqual(percent_change(Decimal(20), Decimal(25)), 25)
        self.assertEqual(percent_change(Decimal(25), Decimal(20)), -20)

    def test_invalid_readings(self):
        for start, end in (("0", "1"), ("1", "-1"), ("NaN", "1"), ("1", "Infinity")):
            with self.subTest(start=start, end=end), self.assertRaises(ValueError):
                percent_change(Decimal(start), Decimal(end))


class TranscriptTests(TestCase):
    def test_same_text_can_still_be_wrong(self):
        expected = "افتح الباب رقم سبعة"
        before = after = "افتح الباب رقم تسعة"
        self.assertEqual(word_errors(before, after), (0, 4))
        self.assertEqual(word_errors(expected, after), (1, 4))

    def test_omission_insertion_and_empty_transcript(self):
        self.assertEqual(word_errors("افتح الباب", "افتح"), (1, 2))
        self.assertEqual(word_errors("افتح الباب", "افتح الباب الآن"), (1, 2))
        self.assertEqual(word_errors("افتح الباب", ""), (2, 2))

    def test_empty_reference(self):
        with self.assertRaises(ValueError):
            word_errors(" ", "افتح الباب")
