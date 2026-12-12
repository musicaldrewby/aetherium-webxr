#!/usr/bin/env python3
"""
Dual HTTP + HTTPS static server for Aetherium WebXR Portal Hub.
- HTTP  on http://localhost:8080        (instant desktop preview)
- HTTPS on https://<LAN-IP>:8443        (required for Meta Quest WebXR over Wi-Fi)

Auto-generates a self-signed certificate in .certs/ using OpenSSL.
"""

import http.server
import os
import shutil
import socket
import ssl
import subprocess
import sys
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CERT_DIR = ROOT / ".certs"
CERT_FILE = CERT_DIR / "cert.pem"
KEY_FILE = CERT_DIR / "key.pem"

HTTP_PORT = int(os.environ.get("HTTP_PORT", "8080"))
HTTPS_PORT = int(os.environ.get("HTTPS_PORT", "8443"))


def get_lan_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except Exception:
        return "127.0.0.1"


def find_openssl() -> str | None:
    candidates = [
        r"C:\Program Files\Git\mingw64\bin\openssl.exe",
        r"C:\Program Files\Git\usr\bin\openssl.exe",
        r"C:\Program Files (x86)\Git\mingw64\bin\openssl.exe",
        r"C:\Program Files (x86)\Git\usr\bin\openssl.exe",
    ]
    for path in candidates:
        if os.path.exists(path):
            return path
    return shutil.which("openssl")


def ensure_cert(lan_ip: str) -> bool:
    if CERT_FILE.exists() and KEY_FILE.exists():
        return True

    openssl = find_openssl()
    if not openssl:
        print("[WARN] OpenSSL not found; HTTPS server will be skipped.")
        return False

    CERT_DIR.mkdir(exist_ok=True)
    cnf_file = CERT_DIR / "openssl.cnf"
    cnf_file.write_text(
        f"""[req]
default_bits = 2048
prompt = no
default_md = sha256
x509_extensions = v3_req
distinguished_name = dn

[dn]
CN = Aetherium Local WebXR

[v3_req]
subjectAltName = @alt_names

[alt_names]
DNS.1 = localhost
IP.1 = 127.0.0.1
IP.2 = {lan_ip}
""",
        encoding="utf-8",
    )

    cmd = [
        openssl,
        "req",
        "-x509",
        "-nodes",
        "-days",
        "365",
        "-newkey",
        "rsa:2048",
        "-keyout",
        str(KEY_FILE),
        "-out",
        str(CERT_FILE),
        "-config",
        str(cnf_file),
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print("[WARN] Failed to generate SSL certificate:", result.stderr)
        return False
    return True


class WebXRHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".svg": "image/svg+xml",
        ".wasm": "application/wasm",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        super().end_headers()

    def log_message(self, format, *args):
        # Keep console output clean
        if args and str(args[1]).startswith(("4", "5")):
            super().log_message(format, *args)


def start_http():
    server = http.server.ThreadingHTTPServer(("0.0.0.0", HTTP_PORT), WebXRHandler)
    server.serve_forever()


def start_https():
    server = http.server.ThreadingHTTPServer(("0.0.0.0", HTTPS_PORT), WebXRHandler)
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(certfile=str(CERT_FILE), keyfile=str(KEY_FILE))
    server.socket = ctx.wrap_socket(server.socket, server_side=True)
    server.serve_forever()


def main():
    lan_ip = get_lan_ip()
    has_https = ensure_cert(lan_ip)

    threads = []
    t_http = threading.Thread(target=start_http, daemon=True)
    t_http.start()
    threads.append(t_http)

    if has_https:
        t_https = threading.Thread(target=start_https, daemon=True)
        t_https.start()
        threads.append(t_https)

    print("\n============================================================")
    print("  AETHERIUM // Personal WebXR Portal Hub")
    print("============================================================")
    print(f"  Desktop Preview (HTTP):   http://localhost:{HTTP_PORT}")
    if has_https:
        print(f"  Meta Quest (HTTPS):       https://{lan_ip}:{HTTPS_PORT}")
        print(f"  Local HTTPS:              https://localhost:{HTTPS_PORT}")
        print("\n  Tip for Meta Quest Browser:")
        print("  1. Make sure Quest & PC are on the same Wi-Fi network.")
        print(f"  2. Open https://{lan_ip}:{HTTPS_PORT} in Quest Browser.")
        print("  3. Tap 'Advanced' -> 'Proceed' once to accept the local cert.")
        print("  4. Tap 'Enter VR' and step through any glowing portal!")
    print("============================================================\n")
    print("Press Ctrl+C to stop.\n")

    try:
        while True:
            for t in threads:
                t.join(timeout=0.5)
    except KeyboardInterrupt:
        print("\nShutting down server...")
        sys.exit(0)


if __name__ == "__main__":
    main()
