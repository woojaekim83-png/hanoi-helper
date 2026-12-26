"""python -m unittest discover -s scripts -p 'test_*.py'"""
import contextlib
import io
import unittest
import urllib.error

import fetch_policy

GOOD = ('<table><tr><td>Lãi suất tái chiết khấu</td><td>3,000%</td><td>1123/QĐ-NHNN ngày 16/06/2023</td><td>19/06/2023</td></tr>'
        '<tr><td>Lãi suất tái cấp vốn</td><td>4,500%</td><td>1123/QĐ-NHNN ngày 16/06/2023</td><td>19/06/2023</td></tr></table>')
BLOCKED = "<html><head><title>Error</title></head><body>This page can't be displayed.\n event ID is: 123</body></html>"


class FetchRatesTest(unittest.TestCase):
    def run_fetch(self, responses):
        calls, waits, log = [], [], io.StringIO()

        def get():
            calls.append(1)
            r = responses[len(calls) - 1]
            if isinstance(r, Exception):
                raise r
            return r

        with contextlib.redirect_stdout(log):
            try:
                result = fetch_policy.fetch_rates(get=get, sleep=waits.append)
            except Exception as e:
                result = e
        return result, len(calls), waits, log.getvalue()

    def test_succeeds_first_time_without_waiting(self):
        result, calls, waits, _ = self.run_fetch([(200, GOOD)])
        self.assertEqual(result['refinancing'], 4.5)
        self.assertEqual(result['discount'], 3.0)
        self.assertEqual((calls, waits), (1, []))

    def test_retries_after_page_without_table(self):
        result, calls, waits, _ = self.run_fetch([(200, BLOCKED), (200, GOOD)])
        self.assertEqual(result['refinancing'], 4.5)
        self.assertEqual((calls, len(waits)), (2, 1))

    def test_logs_status_title_size_and_text_of_bad_page(self):
        _, _, _, log = self.run_fetch([(200, BLOCKED), (200, GOOD)])
        for part in ('HTTP 200', "제목 'Error'", f'{len(BLOCKED)}자', "This page can't be displayed. event ID is: 123"):
            self.assertIn(part, log)

    def test_logs_and_retries_http_error(self):
        err = urllib.error.HTTPError(fetch_policy.URL, 403, 'No server', {}, io.BytesIO(BLOCKED.encode()))
        result, calls, _, log = self.run_fetch([err, (200, GOOD)])
        self.assertEqual(result['refinancing'], 4.5)
        self.assertEqual(calls, 2)
        self.assertIn('HTTP 403', log)

    def test_retries_network_error(self):
        result, calls, _, log = self.run_fetch([TimeoutError('timed out'), (200, GOOD)])
        self.assertEqual(result['refinancing'], 4.5)
        self.assertIn('timed out', log)

    def test_gives_up_after_three_tries(self):
        result, calls, waits, _ = self.run_fetch([(200, BLOCKED)] * 3)
        self.assertIsInstance(result, Exception)
        self.assertEqual((calls, waits), (3, [60, 180]))


if __name__ == '__main__':
    unittest.main()
