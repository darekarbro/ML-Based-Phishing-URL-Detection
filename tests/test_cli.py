import json
import sys
from pathlib import Path

import pytest
import requests

import predict

FEATURES = json.loads(Path(__file__).with_name("example-features.json").read_text())


@pytest.mark.parametrize(("status", "body", "expected", "output"), [
    (200, {"probability": 20, "message": "Advisory", "features": FEATURES}, 0, "path_depth"),
    (200, {"probability": 20, "message": "Advisory", "features": {"path_depth": 1}}, 1, "invalid response"),
    (200, {"probability": 20, "message": "Advisory", "features": {**FEATURES, "count.": -1}}, 1, "invalid response"),
    (200, {"probability": 20, "message": "Advisory", "features": []}, 1, "invalid response"),
    (200, {"probability": 20, "message": "Advisory", "features": {"path_depth": {}}}, 1, "invalid response"),
    (200, {"probability": True, "message": "Advisory", "features": {"path_depth": 1}}, 1, "invalid response"),
    (302, {}, 1, "redirect"),
])
def test_cli_detailed_response_handling(monkeypatch, capsys, status, body, expected, output):
    response = requests.Response()
    response.status_code = status
    response._content = json.dumps(body).encode()

    def post(url, *, json, timeout, allow_redirects):
        assert url == "http://127.0.0.1:8000/predict"
        assert json == {"url": "https://example.com", "mode": "detailed"}
        assert timeout == 20
        assert allow_redirects is False
        return response

    monkeypatch.setattr(predict.requests, "post", post)
    monkeypatch.setattr(sys, "argv", ["predict.py", "https://example.com", "--mode", "detailed"])

    assert predict.main() == expected
    captured = capsys.readouterr()
    assert output in (captured.out if expected == 0 else captured.err)
