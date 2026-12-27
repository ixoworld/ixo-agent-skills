"""Validate Portal Sites assets and optionally compare a trusted local Portal checkout."""
import argparse
import importlib.util
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile

sys.dont_write_bytecode = True


def check(ok, message):
    if not ok:
        raise ValueError(message)


def main(root=None, portal=None, **kwargs):
    root = Path(root or Path(__file__).resolve().parents[1]).resolve()
    check(root.name == "portal-sites", "Skill folder mismatch")
    for name in ["SKILL.md", "AGENTS.md", "agents/openai.yaml", "scripts/build_site.py", "examples/mcp/server.mjs", "examples/mcp/app.html"]:
        check((root / name).is_file(), name)
    check("name: portal-sites\n" in (root / "SKILL.md").read_text(), "Missing skill name")
    for page in root.rglob("*.md"):
        if "node_modules" in page.parts:
            continue
        for link in re.findall(r'\]\(([^)]+)\)', page.read_text(encoding="utf-8")):
            if not link.startswith("https://"):
                check((page.parent / link).is_file(), link)
    module = importlib.util.spec_from_file_location("build_site", root / "scripts/build_site.py")
    build = importlib.util.module_from_spec(module)
    module.loader.exec_module(build)
    template = (root / "templates/managed/template.html").read_text()
    check(template.count("SPEC") == 1 and "window.ixoBridge" in template, "Invalid template")
    schemas = {k: json.loads((root / "schemas" / (k + ".schema.json")).read_text()) for k in ("managedManifest", "spec", "incoming", "outgoing")}
    manifest = json.loads((root / "templates/managed/manifest.json").read_text())
    check(manifest["site"]["profile"] == "portal-sites" and manifest["site"]["revision"] == "1.1", "Profile mismatch")
    check(manifest["capabilities"] == [] and all(v is False for v in manifest["features"].values()), "Privileges")
    check(manifest["iframe"]["src"] == "https://s-" + manifest["appId"] + "-" + manifest["site"]["release"] + ".qispace.app/index.html", "Host mismatch")
    for widget in [{"kind":"script","title":"Bad"}, {"kind":"text","title":"A","text":"B","extra":1}, {"kind":"chart","title":"A","points":[{"label":"B","value":True}]}]:
        try:
            build.validate(dict(title="Test", description="", widgets=[widget]))
        except ValueError:
            continue
        raise ValueError("Accepted invalid widget")
    with tempfile.TemporaryDirectory() as directory:
        temp = Path(directory)
        cases = []
        for example in sorted((root / "examples").glob("*/spec.json")):
            for locale, path in (("en", example), ("de", example.with_name("spec.de.json"))):
                output = temp / (example.parent.name + "-" + locale + ".html")
                build.main(path, output, locale)
                cases.append([str(path), str(output), locale])
        check(len(cases) >= 4, "Missing examples")
        bad = temp / "input.json"
        bad.write_text(json.dumps(dict(title="</script><script>broken()", description="", widgets=[])))
        build.main(bad, temp / "escaped.html")
        check("</script><script>broken()" not in (temp / "escaped.html").read_text(), "Unsafe output")
        if portal:
            repo = Path(portal).resolve()
            bundle = temp / "contract.cjs"
            subprocess.run([str(repo / "node_modules/.bin/esbuild"), "packages/site-contract/src/index.ts", "--bundle", "--platform=node", "--format=cjs", "--outfile=" + str(bundle)], cwd=repo, check=True)
            code = """
const fs=require('node:fs'), assert=require('node:assert/strict'), c=require(process.argv[1]);
const {cases,manifest,schemas}=JSON.parse(fs.readFileSync(0,'utf8'));
const {zodToJsonSchema}=require("zod-to-json-schema");
for(const [name,expected] of Object.entries(schemas)){
 const schema=zodToJsonSchema(c[name],{name});
 if(name==="managedManifest") delete schema.definitions.managedManifest.properties.capabilities.items;
 assert.deepEqual(JSON.parse(JSON.stringify(schema)),expected);
}
assert.deepEqual(manifest,c.manifest(manifest.appId,manifest.name,manifest.site.release));
for(const [src,dst,locale] of cases) {
 const data=c.spec.parse(JSON.parse(fs.readFileSync(src,'utf8')));
 assert.equal(fs.readFileSync(dst,'utf8'),c.render(data,locale));
}
"""
            subprocess.run(["node", "-e", code, str(bundle)], input=json.dumps(dict(cases=cases, manifest=manifest, schemas=schemas)), cwd=repo, text=True, check=True)
    return {"examples":len(cases), "checked_portal":bool(portal)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", nargs="?")
    parser.add_argument("--portal")
    print(main(**vars(parser.parse_args())))
