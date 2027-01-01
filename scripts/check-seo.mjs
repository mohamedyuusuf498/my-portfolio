// Validates SEO files. Run after a build:  npm run check:seo
// Or against the live site:                npm run check:seo -- https://example.com
import { readFile } from "node:fs/promises";
import path from "node:path";

const dist = path.resolve(import.meta.dirname, "../dist");
const live = process.argv[2]?.replace(/\/$/, "");
const errors = [];
const check = (ok, msg) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${msg}`);
  if (!ok) errors.push(msg);
};

async function load(urlPath) {
  if (live) {
    const res = await fetch(live + urlPath, { signal: AbortSignal.timeout(20_000) });
    return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
  }
  const file = urlPath.endsWith("/") ? `${urlPath}index.html` : urlPath;
  return readFile(path.join(dist, file)).catch(() => null);
}

const count = (html, re) => [...html.matchAll(re)].length;
const attr = (html, re) => html.match(re)?.[1];
const pages = {};
for (const p of ["/", "/ar/"]) pages[p] = (await load(p))?.toString("utf8") ?? "";

const site = attr(pages["/"], /rel="canonical"\s+href="([^"]+)"/)?.replace(/\/$/, "");
check(!!site, `site address from canonical: ${site}`);
if (live) check(live === site, "canonical matches the address being tested");

const titles = new Set();
const assets = new Set();
for (const [p, html] of Object.entries(pages)) {
  check(html.length > 0, `${p} exists`);
  const title = attr(html, /<title>([^<]+)<\/title>/);
  check(count(html, /<title>/g) === 1 && !titles.has(title), `${p} one unique title (${title?.length} chars)`);
  titles.add(title);
  const desc = attr(html, /name="description"\s+content="([^"]+)"/);
  check(desc?.length >= 70 && desc.length <= 165, `${p} description length ${desc?.length}`);
  check(attr(html, /rel="canonical"\s+href="([^"]+)"/) === site + p, `${p} canonical is ${site}${p}`);
  check(count(html, /hreflang="(en|ar|x-default)"\s+href="https/g) === 3, `${p} hreflang en, ar, x-default`);
  check(!/noindex/i.test(html), `${p} is indexable`);
  check(count(html, /<h1[\s>]/g) === 1, `${p} has one h1`);

  const keys = [...html.matchAll(/<meta\s+(?:name|property)="([^"]+)"/g)].map((m) => m[1]);
  const dupes = keys.filter((k, i) => keys.indexOf(k) !== i);
  check(dupes.length === 0, `${p} no duplicate meta tags ${dupes.join(", ")}`);
  for (const k of ["og:title", "og:description", "og:url", "og:image", "twitter:card", "twitter:image"])
    check(keys.includes(k), `${p} has ${k}`);

  const imgs = [...html.matchAll(/<img\s[^>]*>/g)].map((m) => m[0]);
  check(imgs.length > 0 && imgs.every((i) => /alt="[^"]+"/.test(i)), `${p} all ${imgs.length} images have alt text`);

  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  let person;
  try {
    const nodes = blocks.flatMap((b) => JSON.parse(b[1])).flatMap((n) => n["@graph"] ?? [n]);
    person = nodes.map((n) => (n["@type"] === "Person" ? n : n.mainEntity)).find((n) => n?.["@type"] === "Person");
  } catch (e) {
    check(false, `${p} JSON-LD parses: ${e.message}`);
  }
  check(
    person?.name === "Mohamed Yusuf Abdi" &&
      person.alternateName.includes("محمد يوسف عبدي") &&
      person.alternateName.includes("Mohamed Yousuf Abdi"),
    `${p} JSON-LD Person has all three names`
  );
  check((person?.sameAs ?? []).every((u) => /^https:\/\/[^#]+$/.test(u)), `${p} sameAs holds real URLs`);

  for (const m of html.matchAll(/(?:src|href|content)="([^"]+\.(?:jpg|png|webp|svg|css|js))"/g))
    assets.add(m[1].replace(site, ""));
  for (const m of html.matchAll(/href="#([^"]+)"/g))
    check(html.includes(`id="${m[1]}"`), `${p} link #${m[1]} has a target`);
}

const text = pages["/"].replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, "");
for (const s of ["Mohamed Yusuf Abdi", "I am a motivated and ambitious", "Universiti Tun Hussein Onn", "Promotex"])
  check(text.includes(s), `homepage text readable without JavaScript: "${s}"`);

for (const a of assets) check(!!(await load(a)), `asset ${a}`);

const map = (await load("/sitemap.xml"))?.toString("utf8") ?? "";
const locs = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
check(map.startsWith("<?xml") && locs.join() === `${site}/,${site}/ar/`, "sitemap lists both canonical pages");
for (const m of map.matchAll(/<image:loc>([^<]+)</g))
  check(!!(await load(m[1].replace(site, ""))), `sitemap image ${m[1].replace(site, "")}`);

const robots = (await load("/robots.txt"))?.toString("utf8").replace(/\r/g, "") ?? "";
check(/User-agent: \*\nAllow: \//.test(robots), "robots.txt allows search engines");
check(/User-agent: OAI-SearchBot\nAllow: \//.test(robots), "robots.txt allows OAI-SearchBot");
check(/User-agent: GPTBot\nDisallow: \//.test(robots), "robots.txt opts out of GPTBot");
check(robots.includes(`Sitemap: ${site}/sitemap.xml`), "robots.txt points to the sitemap");

console.log(errors.length ? `\n${errors.length} problem(s)` : "\nAll checks passed");
process.exitCode = errors.length ? 1 : 0;
