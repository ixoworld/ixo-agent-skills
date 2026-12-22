#!/usr/bin/env python3
"""Render or check a local recipe instruction mapping. No writes or network access."""

import argparse
import copy
import json
import re
import sys
from pathlib import Path


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check(mapping, plan=None, page=None):
    steps = mapping["steps"]
    require(isinstance(steps, list) and steps, "Missing steps")
    for field in ("title", "start", "finish"):
        require(isinstance(mapping[field], str) and mapping[field].strip(), field)
    ids = []
    for step in steps:
        key = step["id"]
        require(re.fullmatch(r"[A-Za-z0-9_.:-]+", key), "Invalid step ID")
        require(key not in ids, "Duplicate step " + key)
        ids.append(key)
        for field in ("can", "role", "label", "do", "success", "recover"):
            require(isinstance(step[field], str) and step[field].strip(), key + " needs " + field)
        require(not step["can"].startswith("qi/"), key + " needs runtime can, not registry type")
        aud = step["aud"]
        require(aud is None or (isinstance(aud, list) and all(
            isinstance(a, str) and a.strip() for a in aud)), key + " invalid audience")
        if step["can"] == "agent/invoke":
            require(isinstance(step.get("skillId"), str) and step["skillId"].strip(), key + " needs skillId")
    if plan is not None:
        nodes = plan["capabilities"]
        require(isinstance(nodes, list) and [n["id"] for n in nodes] == ids,
                "Flow step IDs or visual order differ")
        for step, node in zip(steps, nodes):
            key = node["id"]
            require(node["can"] == step["can"], key + " capability differs")
            require(node.get("aud") == step["aud"], key + " audience differs")
            if node["can"] == "agent/invoke":
                require(node["nb"]["capsuleReference"] == step["skillId"], key + " skill differs")
            for name, field in (("condition", "sourceId"), ("trigger", "sourceBlockId")):
                obj = node.get(name) or {}
                if (name == "condition" and obj) or (name == "trigger" and obj.get("type") == "block.event"):
                    require(obj.get(field) in ids, key + " has missing source")
    if page is not None:
        require(re.findall(r"\[action:([^\]]*)\]", page) == ids, "Instruction references differ")
        sections = re.split(r"(?m)^## +", page)
        require(len(sections) == len(steps) + 2, "Expected one section per action and a finish section")
        require(mapping["start"] in sections[0] and mapping["finish"] in sections[-1],
                "Opening or closing guidance differs")
        for step, section in zip(steps, sections[1:-1]):
            before, marker, after = section.partition("[action:" + step["id"] + "]")
            require(marker and all(step[field] in before for field in ("label", "role", "do"))
                    and all(step[field] in after for field in ("success", "recover")),
                    step["id"] + " guidance missing or misplaced")
    return {"scope": "local structure only", "steps": ids, "readbackChecked": plan is not None,
            "markersChecked": page is not None}


def render(mapping):
    check(mapping)
    lines = ["# " + mapping["title"], mapping["start"]]
    for index, step in enumerate(mapping["steps"], 1):
        lines.extend([f"## {index}. {step['label']} · {step['role']}",
                      step["do"], f"[action:{step['id']}]", step["success"], step["recover"]])
    lines.extend(["## Finish", mapping["finish"]])
    page = "\n\n".join(lines) + "\n"
    check(mapping, page=page)
    return page


def self_test():
    sample = Path(__file__).resolve().parents[1] / "examples" / "testing.json"
    mapping = json.loads(sample.read_text(encoding="utf-8"))
    plan = {"capabilities": [{"id": item["id"], "can": item["can"], "aud": item["aud"],
                              "nb": {"capsuleReference": item.get("skillId")}}
                             for item in mapping["steps"]]}
    page = render(mapping)
    check(mapping, plan, page)
    cases = [
        ("audience", lambda n: n.update(aud=["did:example:other"])),
        ("ID", lambda n: n.update(id="unknown")),
        ("capability", lambda n: n.update(can="other")),
        ("skill", lambda n: n.update(nb={"capsuleReference": "job.briefContext"})),
        ("condition", lambda n: n.update(condition={"sourceId": "missing"})),
        ("event", lambda n: n.update(trigger={"type": "block.event", "sourceBlockId": "missing"}))
    ]
    for name, mutate in cases:
        wrong = copy.deepcopy(plan)
        mutate(wrong["capabilities"][0])
        try:
            check(mapping, wrong, page)
        except ValueError:
            continue
        raise RuntimeError("Undetected mismatch " + name)
    bad_pages = ["", page + page, page.replace("action:submit-report", "action:wrong"),
                 page.replace(mapping["steps"][0]["recover"], ""),
                 page.replace(mapping["steps"][1]["do"], "")]
    for invalid in bad_pages:
        try:
            check(mapping, plan, invalid)
        except ValueError:
            continue
        raise RuntimeError("Undetected instruction mismatch")
    for can in ("qi/agent.invoke", "agent/invoke"):
        invalid = copy.deepcopy(mapping)
        first = invalid["steps"][0]
        first["can"] = can
        del first["skillId"]
        try:
            check(invalid)
        except ValueError:
            continue
        raise RuntimeError("Accepted invalid skill mapping " + can)
    return {"scope": "local fixtures", "valid": 1, "invalidRejected": len(cases) + len(bad_pages) + 2}


def main(mapping=None, readback=None, instructions=None, page=False, self_test_only=False, **kwargs):
    """Accept local file paths. Return Markdown or a structural check result."""
    if self_test_only:
        require(not any((mapping, readback, instructions, page)), "Use --self-test alone")
        return self_test()
    require(mapping, "Supply mapping.json")
    source = json.loads(Path(mapping).read_text(encoding="utf-8"))
    require(isinstance(source, dict), "Invalid mapping")
    if page:
        require(not readback and not instructions, "Use --page alone with a mapping")
        return render(source)
    require(readback and instructions, "Supply --readback and --instructions")
    plan = json.loads(Path(readback).read_text(encoding="utf-8"))
    require(isinstance(plan, dict), "Missing Flow readback")
    return check(source, plan, Path(instructions).read_text(encoding="utf-8"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mapping", nargs="?")
    parser.add_argument("--readback")
    parser.add_argument("--instructions")
    parser.add_argument("--page", action="store_true")
    parser.add_argument("--self-test", dest="self_test_only", action="store_true")
    try:
        result = main(**vars(parser.parse_args()))
        print(result if isinstance(result, str) else json.dumps(result, ensure_ascii=False))
    except (KeyError, ValueError, TypeError, AttributeError, OSError) as error:
        parser.error(str(error))
