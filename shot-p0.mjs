import { chromium } from "playwright";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = [];
p.on("pageerror", (e) => errs.push(e.message));
await p.goto("http://localhost:4173/", { waitUntil: "networkidle" });
await p.getByText("Load example", { exact: false }).click();
await p.waitForTimeout(1200);
await p.fill('input[placeholder*="Search"]', "مقاومة");
await p.waitForTimeout(400);
const arHits = await p.evaluate(() => {
  const aside = document.querySelector("aside.left, aside");
  const items = [...(aside?.querySelectorAll("button, li, .item, .lib") ?? [])];
  return items.filter((c) => c.offsetParent !== null && /مقاوم|Resistor/.test(c.textContent ?? "")).length;
});
console.log('search "مقاومة" matches:', arHits);
await p.fill('input[placeholder*="Search"]', "");
await p.waitForTimeout(300);
await p.mouse.click(458, 322);
await p.waitForTimeout(400);
const panel = await p.evaluate(() => {
  const t = document.querySelector("aside.right")?.innerText ?? "";
  return {
    hasVoltage: /Voltage \(V\)/.test(t),
    voltageValue: t.match(/Voltage \(V\)[\s\S]{0,12}?(-?[\d.]+)/)?.[1] ?? "?",
    hasName: /Name/.test(t),
  };
});
console.log("props:", JSON.stringify(panel));
await p.screenshot({ path: "/home/user/p0-check.png" });
console.log("errors:", errs.length ? errs : "none");
await b.close();
