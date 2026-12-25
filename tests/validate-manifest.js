// Validate the extension manifest, referenced files, and PNG signatures.
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const ext = path.join(root, "extension");
const manifest = JSON.parse(fs.readFileSync(path.join(ext, "manifest.json"), "utf8"));
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function check(cond, msg) { if (!cond) { console.error("FAIL:", msg); process.exit(1); } }
function checkPng(filePath, label, size) {
  check(fs.existsSync(filePath), "missing file " + label);
  const bytes = fs.readFileSync(filePath);
  check(bytes.subarray(0, 8).equals(PNG_SIG), "invalid PNG header in " + label);
  check(bytes.length >= 33 && bytes.readUInt32BE(8) === 13 &&
        bytes.toString("ascii", 12, 16) === "IHDR", "missing PNG IHDR in " + label);
  if (size) {
    check(bytes.readUInt32BE(16) === size && bytes.readUInt32BE(20) === size,
          "expected " + size + "x" + size + " icon in " + label);
  }
}

function checkPage(page) {
  const file = path.join(ext, page);
  check(fs.existsSync(file), "missing page " + page);
  const html = fs.readFileSync(file, "utf8");
  for (const [, quoted, bare] of html.matchAll(/<[^>]*?\s(?:src|href)\s*=\s*(?:["']([^"']+)["']|([^\s"'<>]+))/gi)) {
    const ref = quoted || bare;
    check(!/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(ref), "non-local reference " + ref + " in " + page);
    const asset = path.resolve(path.dirname(file), ref.split(/[?#]/)[0]);
    check(asset.startsWith(ext + path.sep) && fs.existsSync(asset) && fs.statSync(asset).isFile(),
          "missing asset " + ref + " in " + page);
  }
}

check(manifest.manifest_version === 3, "manifest_version must be 3");
check(manifest.name && manifest.version && manifest.description, "name/version/description required");
check(typeof manifest.description === "string" && [...manifest.description].length <= 132,
      "manifest description must be at most 132 characters");
check(JSON.stringify(manifest.permissions) === JSON.stringify(["storage"]),
      "only the storage permission is allowed");
for (const key of ["optional_permissions", "host_permissions", "optional_host_permissions",
                   "background", "web_accessible_resources", "content_scripts"]) {
  check(!Object.hasOwn(manifest, key), "manifest must not declare " + key);
}

for (const icons of [manifest.icons, manifest.action.default_icon]) {
  check(icons && Object.keys(icons).join(",") === "16,32,48,128", "required icon sizes: 16, 32, 48, 128");
  for (const [size, ref] of Object.entries(icons)) checkPng(path.join(ext, ref), ref, Number(size));
}
checkPng(path.join(root, "docs", "preview.png"), "docs/preview.png");
checkPage(manifest.action.default_popup);
checkPage("game.html");
console.log("manifest OK:", manifest.name, manifest.version,
            "| permissions:", manifest.permissions.join(","));
