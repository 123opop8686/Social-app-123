const fs = require("fs");
const path = require("path");
const babel = require("@babel/core");

const source = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");

const styleMatch = source.match(/<style>([\s\S]*?)<\/style>/i);
const scriptMatch = source.match(/<script>\s*([\s\S]*?)<\/script>/i);
if (!styleMatch || !scriptMatch) {
  throw new Error("Could not find the application style or script");
}

let css = styleMatch[1].replace(/100dvh/g, "100vh").replace(/94dvh/g, "94vh");
css += `
/* PS3 NetFront compatibility */
html, body { width: 100%; height: 100%; overflow: hidden; }
body { display: block; }
.app {
  width: 100%;
  height: 100vh;
  max-width: 620px;
  min-height: 320px;
  margin: 0 auto;
  border-radius: 0;
  position: relative;
  display: block;
}
.header, .nav, .composer { position: absolute; left: 0; right: 0; width: 100%; }
.header { top: 0; }
.nav { bottom: 0; }
.composer { bottom: 64px; }
.content {
  position: absolute;
  top: 64px;
  bottom: 128px;
  left: 0;
  right: 0;
  height: auto;
  width: 100%;
}
.login { position: absolute; }
.head-info { float: right; }
.head-actions { float: left; }
.nav button { float: right; width: 20%; height: 64px; }
.composer-row { display: block; overflow: hidden; }
.composer-row > * { float: right; margin-left: 4px; }
.composer-row input { width: calc(100% - 180px); }
.tab { height: 100%; overflow-y: auto; }
.field, .primary, .secondary { max-width: 100%; }
.message { clear: both; }
.message.me { float: right; }
.message.other { float: left; }
`;

const transformed = babel.transformSync(scriptMatch[1], {
  filename: "app.js",
  presets: [["@babel/preset-env", { targets: { ie: "11" } }]],
  compact: false
}).code;

const compatibilityScript = `
if (!Object.values) {
  Object.values = function(object) {
    var values = [];
    for (var key in object) {
      if (Object.prototype.hasOwnProperty.call(object, key)) values.push(object[key]);
    }
    return values;
  };
}
if (!Array.prototype.includes) {
  Array.prototype.includes = function(value) {
    return this.indexOf(value) !== -1;
  };
}
if (!String.prototype.startsWith) {
  String.prototype.startsWith = function(value) {
    return this.indexOf(value) === 0;
  };
}
if (!navigator.clipboard) {
  navigator.clipboard = {
    writeText: function(text) {
      var field = document.createElement("textarea");
      field.value = text;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(field);
    }
  };
}
`;

let html = source
  .replace(/<meta name="viewport"[^>]*>/i,
    '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">')
  .replace(/<script src="https:\/\/www\.gstatic\.com\/firebasejs\/8\.10\.1\/firebase-app\.js"><\/script>/i,
    '<script src="./vendor/firebase-app.js"></script>')
  .replace(/<script src="https:\/\/www\.gstatic\.com\/firebasejs\/8\.10\.1\/firebase-database\.js"><\/script>/i,
    '<script src="./vendor/firebase-database.js"></script>')
  .replace(/<style>[\s\S]*?<\/style>/i, `<style>${css}</style>`)
  .replace(/<script>\s*[\s\S]*?<\/script>/i,
    () => `<script src="./vendor/promise-polyfill.js"></script>\n<script>${compatibilityScript}\n${transformed}</script>`);

const ps3Dir = path.join(__dirname, "ps3");
const vendorDir = path.join(ps3Dir, "vendor");
fs.mkdirSync(vendorDir, { recursive: true });
fs.writeFileSync(path.join(ps3Dir, "index.html"), html);

const promisePolyfill = require.resolve("promise-polyfill/dist/polyfill");
fs.copyFileSync(promisePolyfill, path.join(vendorDir, "promise-polyfill.js"));
fs.copyFileSync(path.join(__dirname, "node_modules/firebase/firebase-app.js"),
  path.join(vendorDir, "firebase-app.js"));
fs.copyFileSync(path.join(__dirname, "node_modules/firebase/firebase-database.js"),
  path.join(vendorDir, "firebase-database.js"));
fs.writeFileSync(path.join(ps3Dir, ".nojekyll"), "");

console.log("Built ps3/index.html");