import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parent
FOLDERS = {"projects": ("projects",), "blog": ("blog/0", "blog")}


def latest_entries():
    entries = {}
    for section, folders in FOLDERS.items():
        candidates = []
        for folder in folders:
            for file in (ROOT / folder).glob("*"):
                if not file.is_file() or file.suffix.lower() != ".html" or file.name.startswith((".", "#", "_")):
                    continue
                path = file.relative_to(ROOT).as_posix()
                added = subprocess.check_output(
                    ["git", "--literal-pathspecs", "log", "-1", "--follow", "--diff-filter=A", "--format=%ct", "--", path],
                    cwd=ROOT, text=True
                ).strip()
                # Local preview can also show a newly written, uncommitted article.
                timestamp = int(added) if added else int(file.stat().st_mtime)
                candidates.append((timestamp, path))
        entries[section] = max(candidates)[1] if candidates else None
    return entries


if __name__ == "__main__":
    print(json.dumps(latest_entries(), ensure_ascii=False))
