import csv
import logging
import os
import re
from datetime import UTC, datetime
from ipaddress import ip_address
from pathlib import Path
from pickle import UnpicklingError
from threading import Lock
from urllib.parse import urlsplit

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from feature_extraction import extract_features, get_feature_names

logger = logging.getLogger(__name__)
ROOT = Path(__file__).resolve().parent
DEFAULT_ORIGINS = (
    "https://ml-based-phishing-url-detection.vercel.app,"
    "http://localhost:5173,http://127.0.0.1:5173,"
    "http://localhost:4173,http://127.0.0.1:4173"
)
MAX_URL_LENGTH = 8192
FEATURE_NAMES = get_feature_names()
CSV_FIELDS = ["timestamp", "url", "probability", *FEATURE_NAMES]
CSV_PATH = ROOT / "predictions_log.csv"
CSV_ENABLED = os.getenv("PHISHGUARD_LOG_FEATURES", "").lower() in {"1", "true"}
csv_lock = Lock()
HOST_LABEL = re.compile(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", re.IGNORECASE)

app = FastAPI(
    title="Phishing URL Detection API",
    description="Advisory phishing risk scores based on lexical URL features.",
    version="1.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip() for origin in os.getenv("PHISHGUARD_CORS_ORIGINS", DEFAULT_ORIGINS).split(",")
        if origin.strip()
    ],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)


def load_artifacts():
    # Joblib files can execute code. This path is reserved for trusted repository artifacts.
    try:
        model = joblib.load(ROOT / "models" / "best_model.pkl")
        scaler = joblib.load(ROOT / "models" / "scaler.pkl")
        if list(scaler.feature_names_in_) != FEATURE_NAMES or model.n_features_in_ != len(FEATURE_NAMES):
            raise ValueError("Model feature schema mismatch")
        phishing_index = list(model.classes_).index(1)
    except (OSError, ValueError, EOFError, AttributeError, ImportError, KeyError, UnpicklingError) as error:
        logger.error("Model artifacts unavailable (%s). Check Git LFS and installed dependencies.", type(error).__name__)
        return None, None, None
    return model, scaler, phishing_index


model, scaler, phishing_index = load_artifacts()


class URLRequest(BaseModel):
    url: str
    mode: str = Field(default="fast", max_length=32)


class PredictionResponse(BaseModel):
    probability: float
    message: str
    features: dict[str, int] | None = None
    timestamp: str


@app.exception_handler(RequestValidationError)
async def validation_error(_request: Request, exc: RequestValidationError):
    # Avoid echoing URLs or arbitrary request values in error responses.
    errors = [{"loc": error["loc"], "msg": error["msg"], "type": error["type"]} for error in exc.errors()]
    return JSONResponse(status_code=422, content={"detail": errors})


def validate_url(value: str) -> str:
    url = value.strip()
    if not url:
        raise ValueError("URL cannot be empty.")
    if len(url) > MAX_URL_LENGTH:
        raise ValueError(f"URL must be at most {MAX_URL_LENGTH} characters.")
    if any(char.isspace() or ord(char) < 32 or ord(char) == 127 or char == "\\" for char in url):
        raise ValueError("Enter a valid HTTP or HTTPS URL.")

    if not url.lower().startswith(("http://", "https://")):
        prefix = re.match(r"^[a-z][a-z0-9+.-]*:", url, re.IGNORECASE)
        if prefix and not re.match(r"[0-9]+(?:[/?#]|$)", url[prefix.end():]):
            raise ValueError("Enter a valid HTTP or HTTPS URL.")
        url = f"http://{url}"

    try:
        parts = urlsplit(url)
        host = parts.hostname
        if not host or (parts.port is not None and parts.port == 0):
            raise ValueError
        try:
            ip_address(host)
        except ValueError:
            ascii_host = host.rstrip(".").encode("idna").decode("ascii")
            if len(ascii_host) > 253 or not all(HOST_LABEL.fullmatch(label) for label in ascii_host.split(".")):
                raise ValueError from None
    except (ValueError, UnicodeError):
        raise ValueError("Enter a valid HTTP or HTTPS URL.") from None
    return url


def log_features(features: dict[str, int], probability: float, timestamp: str) -> None:
    try:
        with csv_lock, CSV_PATH.open("a", newline="", encoding="utf-8") as output:
            writer = csv.DictWriter(output, fieldnames=CSV_FIELDS)
            if output.tell() == 0:
                writer.writeheader()
            # Keep the URL column for existing Power BI imports and leave it blank.
            writer.writerow({"timestamp": timestamp, "probability": probability, **features})
    except OSError as error:
        logger.warning("Could not write optional prediction export (%s).", type(error).__name__)


@app.get("/health")
def health():
    if model is None:
        raise HTTPException(status_code=503, detail="Model assets are unavailable.")
    return {"status": "ok"}


@app.post("/predict", response_model=PredictionResponse)
def predict_url(request: URLRequest):
    try:
        url = validate_url(request.url)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error

    mode = request.mode.lower()
    if mode not in {"fast", "detailed"}:
        raise HTTPException(status_code=400, detail="Invalid mode. Use 'fast' or 'detailed'.")
    if model is None:
        raise HTTPException(status_code=503, detail="Model assets are unavailable.")

    try:
        features = extract_features(url)
        frame = pd.DataFrame([features], columns=FEATURE_NAMES)
        scaled = scaler.transform(frame)
        probability = round(float(model.predict_proba(scaled)[0][phishing_index]) * 100, 2)
    except Exception as error:
        logger.error("Prediction failed (%s).", type(error).__name__)
        raise HTTPException(status_code=500, detail="Prediction failed.") from error

    timestamp = datetime.now(UTC).isoformat()
    if CSV_ENABLED:
        log_features(features, probability, timestamp)
    return PredictionResponse(
        probability=probability,
        message=f"Model phishing score is {probability}%. Treat this result as advisory.",
        features=features if mode == "detailed" else None,
        timestamp=timestamp,
    )
