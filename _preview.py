"""Preview the homepage locally with the same music directory as GitHub Pages."""
from _latest_entries import latest_entries
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent


class Preview(SimpleHTTPRequestHandler):
    def do_GET(self):
        endpoint = urlsplit(self.path).path
        if endpoint == "/latest-home.json":
            return self.send_json(latest_entries())
        if endpoint == "/home-entries.json":
            paths = sorted("/" + p.relative_to(ROOT).as_posix()
                           for folder in ("projects", "blog")
                           for p in (ROOT / folder).glob("*")
                           if p.is_file() and p.suffix.lower() == ".html"
                           and not p.name.startswith((".", "_", "#")))
            return self.send_json(paths)
        if endpoint != "/tracks.json":
            return super().do_GET()
        music = ROOT / "asset/0/music"
        tracks = sorted(p.name for p in music.glob("*") if p.is_file()
                        and p.suffix.lower() == ".mp3" and not p.name.startswith("."))
        self.send_json(tracks)

    def send_json(self, values):
        data = json.dumps(values, ensure_ascii=False).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    print("Open http://127.0.0.1:8000/", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8000), partial(Preview, directory=ROOT)).serve_forever()
