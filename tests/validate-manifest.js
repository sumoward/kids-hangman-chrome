// Validate the extension manifest and that every referenced file exists.
const fs = require("node:fs");
const path = require("node:path");
const ext = path.join(__dirname, "..", "extension");
const manifest = JSON.parse(fs.readFileSync(path.join(ext, "manifest.json"), "utf8"));

function check(cond, msg) { if (!cond) { console.error("FAIL:", msg); process.exit(1); } }
check(manifest.manifest_version === 3, "manifest_version must be 3");
check(manifest.name && manifest.version && manifest.description, "name/version/description required");
check(JSON.stringify(manifest.permissions) === JSON.stringify(["storage"]),
      "only the storage permission is allowed");
check(!manifest.host_permissions, "no host permissions");
check(!manifest.content_scripts, "no content scripts");

const refs = [manifest.action.default_popup,
              ...Object.values(manifest.icons),
              ...Object.values(manifest.action.default_icon)];
for (const ref of refs) check(fs.existsSync(path.join(ext, ref)), "missing file " + ref);
for (const f of ["game.html", "app.js", "game.js", "words.js", "styles.css", "popup.js", "popup.css"]) {
  check(fs.existsSync(path.join(ext, f)), "missing file " + f);
}
console.log("manifest OK:", manifest.name, manifest.version,
            "| permissions:", manifest.permissions.join(","));
