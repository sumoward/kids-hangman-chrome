// Validate the extension manifest, referenced files, and PNG signatures.
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const ext = path.join(root, "extension");
const manifest = JSON.parse(fs.readFileSync(path.join(ext, "manifest.json"), "utf8"));
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function check(cond, msg) { if (!cond) { console.error("FAIL:", msg); process.exit(1); } }
function checkPng(filePath, label) {
  check(fs.existsSync(filePath), "missing file " + label);
  const head = fs.readFileSync(filePath).subarray(0, 8);
  check(head.equals(PNG_SIG), "invalid PNG header in " + label);
}

check(manifest.manifest_version === 3, "manifest_version must be 3");
check(manifest.name && manifest.version && manifest.description, "name/version/description required");
check(JSON.stringify(manifest.permissions) === JSON.stringify(["storage"]),
      "only the storage permission is allowed");
check(!manifest.host_permissions, "no host permissions");
check(!manifest.content_scripts, "no content scripts");

check(fs.existsSync(path.join(ext, manifest.action.default_popup)), "missing popup");
for (const ref of new Set([...Object.values(manifest.icons), ...Object.values(manifest.action.default_icon)])) {
  checkPng(path.join(ext, ref), ref);
}
checkPng(path.join(root, "docs", "preview.png"), "docs/preview.png");
for (const f of ["game.html", "app.js", "game.js", "words.js", "styles.css", "popup.js", "popup.css"]) {
  check(fs.existsSync(path.join(ext, f)), "missing file " + f);
}
console.log("manifest OK:", manifest.name, manifest.version,
            "| permissions:", manifest.permissions.join(","));
