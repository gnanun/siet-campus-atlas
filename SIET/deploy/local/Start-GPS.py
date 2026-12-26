"""Run the bundled SIET visitor page only on this device. Python 3.8+."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import sys

host, port = "127.0.0.1", 8765
url = f"http://{host}:{port}/"
page = Path(__file__).resolve().with_name("index.html")
if not page.exists():
    raise SystemExit("Extract the ZIP first. Keep Start-GPS.py and index.html together.")
html = page.read_bytes()

class CampusPage(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get("Host") not in (f"{host}:{port}", f"localhost:{port}") or self.path.split("?")[0] not in ("/", "/index.html"):
            return self.send_error(404)
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Permissions-Policy", "geolocation=(self)")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Content-Length", str(len(html)))
        self.end_headers()
        self.wfile.write(html)

if __name__ == "__main__":
    with ThreadingHTTPServer((host,port), CampusPage) as server:
        print("Open", url, "in Chrome on this device. Stop with Ctrl+C.", flush=True)
        if sys.platform == "win32":
            os.startfile(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
