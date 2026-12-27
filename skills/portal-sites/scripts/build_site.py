"""Build a local preview from a data-only specification. No network or credentials."""
import argparse
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


def text(v, limit=100, label=True):
    check(isinstance(v, str), "Expected a string")
    v = v.strip() if label else v
    check((v or not label) and len(v.encode("utf-16-le")) <= limit * 2, "Invalid text length")
    return v


def validate(spec):
    check(isinstance(spec, dict) and set(spec) == {"title", "description", "widgets"}, "Invalid site fields")
    spec["title"] = text(spec["title"])
    text(spec["description"], 640, False)
    widgets = spec["widgets"]
    check(isinstance(widgets, list) and len(widgets) <= 12, "Invalid widget count")
    for w in widgets:
        check(isinstance(w, dict), "Invalid widget")
        field = {"metric": "value", "chart": "points", "text": "text"}.get(w.get("kind"))
        check(field and set(w) == {"kind", "title", field}, "Unsupported widget or extra fields")
        w["title"] = text(w["title"])
        if field == "value":
            w[field] = text(w[field])
        elif field == "text":
            text(w[field], 1400, False)
        else:
            check(isinstance(w[field], list) and 1 <= len(w[field]) <= 12, "Invalid chart")
            for p in w[field]:
                check(isinstance(p, dict) and set(p) == {"label", "value"}, "Invalid point")
                p["label"] = text(p["label"])
                n = p["value"]
                check(type(n) in (float, int) and 0 <= n <= 10**12 and math.isfinite(n), "Invalid number")
    return spec


def main(spec_path=None, output=None, locale="en", **kwargs):
    check(locale in ("en", "de"), "Unsupported locale")
    path = Path(spec_path)
    check(path.stat().st_size <= 131072, "Oversized input")
    data = validate(json.loads(path.read_text(encoding="utf-8")))
    template = (ROOT / "templates/managed/template.html").read_text(encoding="utf-8")
    content = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    page = template.replace('lang="en"', 'lang="' + locale + '"', 1).replace("SPEC", content, 1)
    with Path(output).open("x", encoding="utf-8") as f:
        f.write(page)
    return str(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("spec_path")
    parser.add_argument("output")
    parser.add_argument("--locale", choices=["en", "de"], default="en")
    print(main(**vars(parser.parse_args())))
