import csv
import json
from datetime import datetime
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import API
from feature_extraction import extract_features, get_feature_names

client = TestClient(API.app)


@pytest.mark.parametrize("url", [
    "example.com/path",
    "HTTPS://example.com/login",
    "https://example.com:443",
    "http://[2001:db8::1]/",
    "https://bücher.example/",
    "example.com:8080/path",
    "https://example.com./",
])
def test_supported_urls(url):
    result = client.post("/predict", json={"url": url, "mode": "detailed"})
    assert result.status_code == 200
    body = result.json()
    assert 0 <= body["probability"] <= 100
    assert list(body["features"]) == get_feature_names()
    assert datetime.fromisoformat(body["timestamp"]).utcoffset().total_seconds() == 0


@pytest.mark.parametrize("url", ["", "   ", "example .com", "https://", "mailto:demo@example.com",
                                  "ftp://example.com", "https://example.com:bad", "https://[::1",
                                  "https://example.com..", "https://192.0.2.999/",
                                  "https://example.com:", "https://example.com/\ud800",
                                  "https://example.com/" + "a" * 8192])
def test_invalid_urls(url):
    response = client.post("/predict", content=json.dumps({"url": url}), headers={"Content-Type": "application/json"})
    assert response.status_code == 400


def test_detailed_client_fixture_matches_served_model():
    fixture = json.loads(Path(__file__).with_name("example-features.json").read_text())
    body = client.post("/predict", json={"url": "https://example.com/", "mode": "detailed"}).json()
    assert body["features"] == fixture
    assert body["probability"] == 29.29


def test_prediction_modes_and_readiness():
    assert client.get("/health").json() == {"status": "ok"}
    fast = client.post("/predict", json={"url": "https://example.com"}).json()
    detailed = client.post("/predict", json={"url": "https://example.com", "mode": "Detailed"}).json()
    assert fast["features"] is None
    assert detailed["features"] is not None
    assert fast["probability"] == detailed["probability"]
    assert client.post("/predict", json={"url": "https://example.com", "mode": "quick"}).status_code == 400


def test_feature_values_and_order():
    features = extract_features("HTTPS://www.a.example.com/login/file.txt.exe?demo=1#section")
    assert len(features) == 20
    assert list(features) == list(API.scaler.feature_names_in_)
    assert features["has_https"] == 1
    assert features["subdomain_count"] == 1
    assert features["query_param_count"] == 1
    assert features["double_extension"] == 1
    assert features["has_fragment"] == 1


def test_bad_json_and_wrong_types_do_not_echo_inputs():
    for response in (
        client.post("/predict", json={"url": {"value": "private-placeholder"}}),
        client.post("/predict", json={"url": "https://example.com", "mode": ["private-placeholder"]}),
        client.post("/predict", content='{"url":"private-placeholder"'),
        client.post("/predict", json={}),
    ):
        assert response.status_code == 422
        assert "private-placeholder" not in response.text


def test_missing_models(monkeypatch):
    monkeypatch.setattr(API, "model", None)
    assert client.get("/health").status_code == 503
    assert client.post("/predict", json={"url": "https://example.com"}).status_code == 503


def test_unverified_artifacts_never_reach_joblib(tmp_path, monkeypatch):
    monkeypatch.setattr(API, "ROOT", tmp_path)
    (tmp_path / "models").mkdir()
    (tmp_path / "models" / "best_model.pkl").write_bytes(b"unexpected model")
    monkeypatch.setattr(API.joblib, "load", lambda _: pytest.fail("Unverified model was loaded"))
    assert API.load_artifacts() == (None, None, None)


def test_internal_errors_are_generic(monkeypatch):
    def fail(_url):
        raise RuntimeError("private-placeholder")

    monkeypatch.setattr(API, "extract_features", fail)
    response = client.post("/predict", json={"url": "https://example.com"})
    assert response.status_code == 500
    assert response.json() == {"detail": "Prediction failed."}


def test_optional_csv_excludes_urls_and_handles_write_failure(monkeypatch, tmp_path):
    path = tmp_path / "predictions.csv"
    monkeypatch.setattr(API, "CSV_PATH", path)
    monkeypatch.setattr(API, "CSV_ENABLED", False)
    request = {"url": "https://example.com/?key=synthetic"}
    assert client.post("/predict", json=request).status_code == 200
    assert not path.exists()

    monkeypatch.setattr(API, "CSV_ENABLED", True)
    for _ in range(2):
        assert client.post("/predict", json=request).status_code == 200
    with path.open(encoding="utf-8", newline="") as log_file:
        rows = list(csv.DictReader(log_file))
    assert len(rows) == 2
    assert all(row["url"] == "" for row in rows)
    assert "synthetic" not in path.read_text()

    monkeypatch.setattr(API, "CSV_PATH", tmp_path / "missing" / "predictions.csv")
    assert client.post("/predict", json=request).status_code == 200


def test_cors_allows_local_and_hosted_frontend_only():
    for origin, expected in (
        ("http://localhost:5173", 200),
        ("https://ml-based-phishing-url-detection.vercel.app", 200),
        ("https://example.test", 400),
    ):
        response = client.options("/predict", headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        })
        assert response.status_code == expected
        assert response.headers.get("Access-Control-Allow-Origin") == (origin if expected == 200 else None)
        assert "Access-Control-Allow-Credentials" not in response.headers
