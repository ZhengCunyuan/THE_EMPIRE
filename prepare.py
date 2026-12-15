"""Fetch the pinned V40 runtime assets and run the site on loopback."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"
BUCKET = "empire-embers-v40-ay3c5x"
ENDPOINTS = [f"https://{BUCKET}.storage.googleapis.com/",
             f"https://storage.googleapis.com/{BUCKET}/"]


def download(item):
    name, expected = item
    path = (DIST / name).resolve()
    if DIST not in path.parents or name.split('/')[0] not in {'vendor', 'models', 'assets'}:
        raise ValueError(name)
    if path.exists():
        if sha256(path.read_bytes()).hexdigest() == expected:
            return
        raise ValueError(f"Checksum mismatch, refusing to replace {name}")
    for base in ENDPOINTS:
        result = subprocess.run(["curl", "-fsS", "--max-time", "150", base + name],
                                stdout=subprocess.PIPE)
        if result.returncode == 0 and sha256(result.stdout).hexdigest() == expected:
            path.parent.mkdir(exist_ok=True, parents=True)
            path.write_bytes(result.stdout)
            return
    raise RuntimeError(f"Could not verify {name}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fetch-only", action="store_true")
    args = parser.parse_args()
    manifest = json.loads((ROOT / 'assets.json').read_text())
    with ThreadPoolExecutor(5) as pool:
        list(pool.map(download, manifest.items()))
    print(f"Verified {len(manifest)} runtime files.")
    if not args.fetch_only:
        class Handler(SimpleHTTPRequestHandler):
            extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                              '.wasm': 'application/wasm', '.js': 'text/javascript'}
        with ThreadingHTTPServer(("127.0.0.1", 8090), partial(Handler, directory=str(DIST))) as site:
            print("Open http://127.0.0.1:8090/   Ctrl+C to stop.", flush=True)
            site.serve_forever()
