import argparse
import sys

import requests

from feature_extraction import get_feature_names

API_URL = "http://127.0.0.1:8000/predict"


def main():
    parser = argparse.ArgumentParser(description="Get an advisory phishing URL score.")
    parser.add_argument("url", help="The URL to test")
    parser.add_argument("--mode", choices=["fast", "detailed"], default="fast")
    args = parser.parse_args()

    try:
        response = requests.post(
            API_URL, json={"url": args.url, "mode": args.mode}, timeout=20, allow_redirects=False,
        )
        response.raise_for_status()
    except requests.HTTPError as error:
        print(f"Prediction failed (HTTP {error.response.status_code}).", file=sys.stderr)
        try:
            detail = error.response.json().get("detail")
        except (ValueError, AttributeError):
            detail = None
        if isinstance(detail, str):
            print(detail, file=sys.stderr)
        return 1
    except requests.RequestException:
        print("Could not reach the prediction API. Check that uvicorn API:app is running.", file=sys.stderr)
        return 1

    if 300 <= response.status_code < 400:
        print("The prediction API returned a redirect. Check the local API address.", file=sys.stderr)
        return 1

    try:
        data = response.json()
        score = data["probability"]
        message = data["message"]
        features = data.get("features") if args.mode == "detailed" else None
        if (
            not isinstance(score, (int, float)) or isinstance(score, bool)
            or not 0 <= score <= 100 or not isinstance(message, str)
        ):
            raise ValueError
        if args.mode == "detailed" and (
            not isinstance(features, dict) or features.keys() != set(get_feature_names())
            or any(type(value) is not int or value < 0 for value in features.values())
        ):
            raise ValueError
    except (KeyError, TypeError, ValueError):
        print("The prediction API returned an invalid response.", file=sys.stderr)
        return 1

    print(f"Mode         {args.mode}")
    print(f"Model score  {score}%")
    print(message)
    if features:
        for feature, value in features.items():
            print(f"  {feature:<20} {value}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
