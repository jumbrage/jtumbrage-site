#!/usr/bin/env python3
"""Serve dist/ under /jtumbrage-site/ (mimics GitHub Pages project path) and
screenshot every page at desktop 1440x2400 and mobile 390x2400 with headless Chrome.

  python3 scripts/screens.py [--dist dist] [--out docs/screens] [--suffix ""] [--pages home,book]
"""
import argparse
import functools
import http.server
import subprocess
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PROFILE = Path.home() / ".hermes/cache/scratch/site-chrome"
BASE = "/jtumbrage-site/"
PAGES = {
    "home": "",
    "book": "book/",
    "early-readers": "early-readers/",
    "about": "about/",
    "newsletter": "newsletter/",
    "press": "press/",
    "privacy": "privacy/",
    "404": "does-not-exist/",
}


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def translate_path(self, path):
        if path.startswith(BASE):
            path = "/" + path[len(BASE):]
        else:
            path = "/__missing__"
        return super().translate_path(path)

    def send_error(self, code, message=None, explain=None):
        if code == 404:  # GitHub Pages behaviour: serve /404.html
            body = (Path(self.directory) / "404.html").read_bytes()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().send_error(code, message, explain)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dist", default="dist")
    ap.add_argument("--out", default="docs/screens")
    ap.add_argument("--suffix", default="")
    ap.add_argument("--pages", default=",".join(PAGES))
    ap.add_argument("--height", type=int, default=2400)
    a = ap.parse_args()
    out = ROOT / a.out
    out.mkdir(parents=True, exist_ok=True)
    PROFILE.mkdir(parents=True, exist_ok=True)
    handler = functools.partial(Handler, directory=str(ROOT / a.dist))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    for name in a.pages.split(","):
        url = f"http://127.0.0.1:{port}{BASE}{PAGES[name]}"
        for label, w in (("desktop", 1440), ("mobile", 390)):
            dest = out / f"{name}-{label}{a.suffix}.png"
            # Plain CLI (the documented command) for desktop; CDP emulation for mobile,
            # because headless Chrome clamps --window-size to a ~500px minimum width.
            cmd = ["node", str(ROOT / "scripts/shoot.js"), url, str(w), str(a.height), str(dest)]
            if label == "mobile":
                cmd.append("--mobile")
            r = subprocess.run(cmd, capture_output=True, text=True, timeout=120, check=False)
            print(r.stdout.strip() or r.stderr.strip()[-300:])
    srv.shutdown()


if __name__ == "__main__":
    main()
