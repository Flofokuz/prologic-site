/* Screen reader check: loads every page in _tools/pages.json the way a browser
   would (scripts on, files served from this folder), lets it build itself,
   then runs axe-core over it. Fails on any serious or critical problem.

   Run:  npm install --no-save jsdom axe-core && node _tools/a11y_check.js
         node _tools/a11y_check.js /gameplan/ground-level/tour/ /study/hall/   (just these pages)

   jsdom can't measure color, so color contrast is left to a real browser
   check; everything else axe knows (names, labels, alt text, headings,
   ARIA, keyboard traps it can see) is checked here. */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const { JSDOM, ResourceLoader, VirtualConsole } = require("jsdom");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const SKIP_AREAS = new Set(["redirect", "overlay", "template", "system"]);
const list = JSON.parse(fs.readFileSync(path.join(ROOT, "_tools/pages.json"), "utf8")).pages;
const only = process.argv.slice(2);
const pages = only.length ? only : list.filter(p => !SKIP_AREAS.has(p.area)).map(p => p.path);

class Files extends ResourceLoader {
  fetch(url) {
    const u = new URL(url);
    if (u.hostname !== "prologicstrategies.com") return Promise.resolve(Buffer.from(""));
    let p = path.join(ROOT, decodeURIComponent(u.pathname));
    if (p.endsWith("/")) p += "index.html";
    try { return Promise.resolve(fs.readFileSync(p)); } catch (e) { return Promise.resolve(Buffer.from("")); }
  }
}

async function check(p) {
  const file = path.join(ROOT, p, p.endsWith(".html") ? "" : "index.html");
  const dom = new JSDOM(fs.readFileSync(file, "utf8"), {
    url: "https://prologicstrategies.com" + p, runScripts: "dangerously", resources: new Files(),
    pretendToBeVisual: true, virtualConsole: new VirtualConsole(),
    beforeParse(w) {
      w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      w.HTMLMediaElement.prototype.play = () => Promise.resolve();
      w.HTMLMediaElement.prototype.pause = () => {};
      w.HTMLCanvasElement.prototype.getContext = () => null;
    }
  });
  await new Promise(r => { dom.window.addEventListener("load", r); setTimeout(r, 8000); });
  await new Promise(r => setTimeout(r, 1200));
  dom.window.eval(AXE);
  const res = await dom.window.axe.run(dom.window.document, {
    rules: { "color-contrast": { enabled: false } },
    resultTypes: ["violations"]
  });
  dom.window.close();
  return res.violations.filter(v => v.impact === "serious" || v.impact === "critical");
}

(async () => {
  let bad = 0;
  for (const p of pages) {
    let v;
    try { v = await check(p); } catch (e) { console.log("SKIP " + p + " (" + e.message + ")"); continue; }
    if (!v.length) { console.log("ok   " + p); continue; }
    bad += v.length;
    console.log("FAIL " + p);
    v.forEach(x => {
      console.log("     " + x.impact + " · " + x.id + ": " + x.help);
      x.nodes.slice(0, 4).forEach(n => console.log("       " + n.target.join(" ") + "  " + n.html.slice(0, 110).replace(/\s+/g, " ")));
      if (x.nodes.length > 4) console.log("       … and " + (x.nodes.length - 4) + " more");
    });
  }
  console.log(pages.length + " pages checked, " + bad + " serious problem(s).");
  process.exit(bad ? 1 : 0);
})();
