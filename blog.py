"""Índices do blog. Python 3.10+ e Hugo Extended, sem dependências de parsing."""
import argparse
import csv
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from datetime import datetime
from pathlib import Path, PurePosixPath
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent
LOCAL = ZoneInfo("America/Bahia")
LANGS = {"index.md": "pt", "index.pt.md": "pt", "index.en.md": "en"}
SECTIONS = {"posts", "off-topic"}


def hugo(*args, root=ROOT, capture=False):
    return subprocess.run(["hugo", *args], cwd=root, check=True, text=True,
                          encoding="utf-8", stdout=subprocess.PIPE if capture else None).stdout


def load_views(file):
    if not file:
        return {}
    raw = json.loads(Path(file).read_text(encoding="utf-8"))
    if not isinstance(raw, dict):
        raise ValueError("O arquivo de acessos deve conter um objeto JSON.")
    for key, value in raw.items():
        if not key or type(value) is not int or value < 0:
            raise ValueError(f"Total de acessos inválido para {key!r}.")
    return raw


def indexes(rows, views):
    """Ordena por instante, com agrupamento no fuso de Salvador e desempate estável."""
    result = {}
    posts = {"pt": [], "en": []}
    seen = set()
    for row in rows:
        if row["kind"] != "page" or row["section"] not in SECTIONS:
            continue
        path = PurePosixPath(row["path"])
        lang = LANGS.get(path.name)
        if not lang or len(path.parts) != 4 or path.parts[:2] != ("content", row["section"]):
            raise ValueError(f"Use content/{row['section']}/<id>/index[.en].md em {path}")
        key = path.parent.name
        if (lang, key) in seen:
            raise ValueError(f"ID duplicado em {lang}: {key}")
        seen.add((lang, key))
        if row["date"].startswith("0001-") or not row["title"].strip():
            raise ValueError(f"Informe title e date em {path}")
        stamp = datetime.fromisoformat(row["date"].replace("Z", "+00:00")).astimezone(LOCAL)
        posts[lang].append((stamp, key, row["section"]))

    for lang, records in posts.items():
        records.sort(key=lambda r: (-r[0].timestamp(), r[1]))
        months = {}
        recent, off = [], []
        for stamp, key, section in records:
            ref = f"/{section}/{key}"
            months.setdefault(stamp.strftime("%Y-%m"), []).append(ref)
            recent.append(ref)
            if section == "off-topic":
                off.append(ref)
        # O sort estável mantém a ordem cronológica se as contagens forem iguais.
        top = sorted(recent, key=lambda ref: -views.get(ref.split("/")[-1], 0))[:3]
        result[lang] = {
            "recent": recent, "off": off, "top": top,
            "tech": [r for r in recent if r.startswith("/posts/")],
            "archive": [{"month": month, "pages": pages} for month, pages in months.items()],
        }
    return result


def generate(root, counts=None):
    output = hugo("list", "published", root=root, capture=True)
    rows = csv.DictReader(io.StringIO(output))
    if not {"kind", "path", "section", "title", "date"}.issubset(rows.fieldnames or []):
        raise ValueError("Saída inesperada de hugo list published. Confira a versão do Hugo.")
    data = indexes(rows, load_views(counts))
    dest = root / "data" / "indices.json"
    dest.parent.mkdir(exist_ok=True)
    encoded = json.dumps(data, indent=2, ensure_ascii=False) + "\n"
    if not dest.exists() or dest.read_text(encoding="utf-8") != encoded:
        with tempfile.NamedTemporaryFile(mode="w", dir=root, encoding="utf-8",
                                         delete=False) as f:
            f.write(encoded)
        os.replace(f.name, dest)
    print("Índices gerados • " + " / ".join(
        f"{lang.upper()} {len(v['recent'])}" for lang, v in data.items()), flush=True)
    return data


def snapshot(root, counts):
    paths = [root / "hugo.yaml", *(root / "content").rglob("*.md")]
    if counts:
        paths.append(counts)
    return sorted((str(p), p.stat().st_mtime_ns) for p in paths if p.exists())


def serve(root, counts):
    state = snapshot(root, counts)
    generate(root, counts)
    proc = subprocess.Popen(["hugo", "server", "--disableFastRender", "--bind", "127.0.0.1",
                             "--port", "1313", "--buildDrafts"], cwd=root)
    try:
        while proc.poll() is None:
            time.sleep(0.75)
            current = snapshot(root, counts)
            if current != state:
                try:
                    generate(root, counts)
                except (ValueError, OSError, subprocess.CalledProcessError) as exc:
                    print(f"Índice anterior preservado. Corrija e salve novamente. {exc}", file=sys.stderr)
                state = current
        return proc.returncode
    except KeyboardInterrupt:
        return 0
    finally:
        if proc.poll() is None:
            proc.terminate()
            proc.wait()


def demo_site(dest):
    for name in ("themes", "layouts", "assets"):
        shutil.copytree(ROOT / name, dest / name, dirs_exist_ok=True,
                        ignore=shutil.ignore_patterns(".*"))
    shutil.copy2(ROOT / "hugo.yaml", dest / "hugo.yaml")
    # A demonstração usa a marca do blog sem copiar verificações de domínio.
    (dest / "static").mkdir(exist_ok=True)
    for pattern in ("favicon*", "apple-touch-icon.png", "android-chrome-*.png", "site.webmanifest"):
        for icon in (ROOT / "static").glob(pattern):
            shutil.copy2(icon, dest / "static")
    (dest / "data").mkdir(exist_ok=True)
    (dest / "data/demo.json").write_text('{"active": true}', encoding="utf-8")
    # Só os arquivos de navegação entram na cópia de demonstração.
    for name in ("", "archive", "labs", "notes", *SECTIONS):
        section = dest / "content" / name
        section.mkdir(parents=True, exist_ok=True)
        for page in (ROOT / "content" / name).glob("*.md"):
            if page.name.startswith(("_index.", "about.", "policies.")):
                shutil.copy2(page, section)
    for folder in (*SECTIONS, "tags"):
        shutil.copytree(ROOT / "examples" / folder, dest / "content" / folder, dirs_exist_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("index", "build", "serve", "demo"))
    parser.add_argument("--views", type=Path, help="JSON com totais acumulados por ID")
    args = parser.parse_args()
    if args.mode == "demo":
        with tempfile.TemporaryDirectory(prefix="mateus-demo-") as tmp:
            demo_site(Path(tmp))
            return serve(Path(tmp), ROOT / "examples" / "views.json")
    if args.views is None and (ROOT / "views.json").is_file():
        args.views = ROOT / "views.json"
    if args.mode == "serve":
        return serve(ROOT, args.views)
    generate(ROOT, args.views)
    if args.mode == "build":
        hugo("--minify", "--cleanDestinationDir")


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        sys.exit(f"Falha ao gerar o blog. {exc}")
