#!/usr/bin/env python3
"""
Isla's Cat Clearing — Lightweight local server with automatic JSON persistence.
Run with: python3 server.py
"""
import http.server
import json
import os
import socketserver
import sys
from pathlib import Path
from urllib.parse import urlparse

PORT = int(os.environ.get("PORT", "8742"))
BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "cats_data.json"


def load_saved_data():
    if not DATA_FILE.exists():
        return {"cats": [], "points": 0, "bag": [], "fishFood": 0, "specialFish": [], "structures": [], "foundEggs": [], "avatar": None, "version": 4}
    try:
        with DATA_FILE.open("r", encoding="utf-8") as f:
            data = json.load(f)
            if isinstance(data, dict) and isinstance(data.get("cats"), list):
                data.setdefault("points", 0)
                data.setdefault("bag", [])
                data.setdefault("fishFood", 0)
                data.setdefault("specialFish", [])
                data.setdefault("structures", [])
                data.setdefault("foundEggs", [])
                data.setdefault("avatar", None)
                data.setdefault("version", 4)
                return data
    except (OSError, json.JSONDecodeError):
        pass
    return {"cats": [], "points": 0, "bag": [], "fishFood": 0, "specialFish": [], "structures": [], "foundEggs": [], "avatar": None, "version": 4}


def save_data(payload):
    tmp_path = DATA_FILE.with_suffix(".json.tmp")
    with tmp_path.open("w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    tmp_path.replace(DATA_FILE)


class ClearingHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/cats":
            data = load_saved_data()
            body = json.dumps(data, ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/cats":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                if length > 2_000_000:
                    self.send_error(413, "Payload too large")
                    return
                raw = self.rfile.read(length)
                payload = json.loads(raw.decode("utf-8"))
                if not isinstance(payload, dict) or not isinstance(payload.get("cats"), list):
                    self.send_error(400, "Invalid cats payload")
                    return
                save_data({
                    "version": 4,
                    "cats": payload["cats"],
                    "points": int(payload.get("points", 0)),
                    "bag": payload.get("bag", []) if isinstance(payload.get("bag"), list) else [],
                    "fishFood": int(payload.get("fishFood", 0)),
                    "specialFish": payload.get("specialFish", []) if isinstance(payload.get("specialFish"), list) else [],
                    "structures": payload.get("structures", []) if isinstance(payload.get("structures"), list) else [],
                    "foundEggs": payload.get("foundEggs", []) if isinstance(payload.get("foundEggs"), list) else [],
                    "avatar": payload.get("avatar") if isinstance(payload.get("avatar"), dict) else None,
                    "updatedAt": payload.get("updatedAt"),
                })
                resp = json.dumps({"ok": True, "count": len(payload["cats"])}).encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(resp)))
                self.end_headers()
                self.wfile.write(resp)
            except (ValueError, OSError) as exc:
                self.send_error(400, f"Could not save data: {exc}")
            return
        self.send_error(404, "Not found")

    def log_message(self, fmt, *args):
        # Keep console output tidy
        sys.stdout.write("[Cat Clearing] " + (fmt % args) + "\n")
        sys.stdout.flush()


class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True


def main():
    os.chdir(BASE_DIR)
    with ReusableTCPServer(("127.0.0.1", PORT), ClearingHandler) as httpd:
        url = f"http://127.0.0.1:{PORT}/"
        print(f"Isla's Cat Clearing is blooming at {url}")
        print(f"Cats are saved automatically in: {DATA_FILE}")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nClosing Isla's Cat Clearing. See you after your next book!")


if __name__ == "__main__":
    main()
