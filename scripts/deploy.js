const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const repoRoot = "C:\\dev\\repos\\alanwoodyard-garden";
const vaultPath = "C:\\dev\\vaults\\stax-digital-garden";
const publishedDir = path.join(vaultPath, "03 Published");
const distDir = path.join(repoRoot, "dist");
const compilerBin = path.join(repoRoot, "target", "release", "bosun-garden.exe");

// Slugs stay as directory names. the_sweatshop is frozen until after 2026-12-09.
const DISPLAY_NAMES = {
  galley: "galley",
  freemydata: "FreeMyData",
  seewhatsticks: "SeeWhatSticks",
};

function isMeridianTenant(name) {
  const slug = String(name || "").toLowerCase();
  return slug === "meridian" || slug.startsWith("meridian-") || slug.endsWith("-meridian");
}

function tenantLabel(slug) {
  if (slug === "the_sweatshop") return slug;
  return DISPLAY_NAMES[slug] || slug;
}

console.log(">>> [1/4] Preparing dist directory...");
if (fs.existsSync(distDir)) {
  fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir, { recursive: true });

console.log(">>> [2/4] Compiling published tenants via bosun-garden...");
const tenantCandidates = fs.readdirSync(publishedDir, { withFileTypes: true })
  .filter(d => d.isDirectory())
  .map(d => d.name);

let compiledCount = 0;
let skippedCount = 0;
const start = Date.now();

for (const tenant of tenantCandidates) {
  if (isMeridianTenant(tenant)) {
    console.log(`[-] Skipping isolated tenant: ${tenant}`);
    skippedCount++;
    continue;
  }

  const tenantPath = path.join(publishedDir, tenant);
  // Verify tenant directory contains at least one markdown file
  const hasMarkdown = fs.readdirSync(tenantPath, { recursive: true })
    .some(f => typeof f === "string" && f.endsWith(".md"));

  if (!hasMarkdown) {
    console.log(`[-] Skipping empty tenant directory: ${tenant}`);
    skippedCount++;
    continue;
  }

  process.stdout.write(`[+] Compiling: ${tenant}... `);
  try {
    execSync(`"${compilerBin}" build --vault "${vaultPath}" --output "${distDir}" --tenant "${tenant}" --domain "blog" --origin "https://garden.alanwoodyard.com"`, {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"]
    });
    console.log("OK");
    compiledCount++;
  } catch (err) {
    console.log("FAILED");
    if (err.stdout) console.error("    STDOUT:", err.stdout.trim());
    if (err.stderr) console.error("    STDERR:", err.stderr.trim());
    skippedCount++;
  }
}

const elapsed = ((Date.now() - start) / 1000).toFixed(2);
console.log(`\nCompilation completed: ${compiledCount} tenants built, ${skippedCount} skipped/failed in ${elapsed}s.`);

console.log(">>> [3/4] Generating root index and edge security headers...");
const ogSource = path.join(repoRoot, "public", "og-image.png");
fs.copyFileSync(ogSource, path.join(distDir, "og-image.png"));
console.log("    Copied public/og-image.png to dist/og-image.png");
const tenantDirs = fs.readdirSync(distDir, { withFileTypes: true })
  .filter(d => d.isDirectory() && !d.name.startsWith("_") && !isMeridianTenant(d.name))
  .sort((a, b) => a.name.localeCompare(b.name));

const tenantCards = tenantDirs.map(d => {
  const count = fs.readdirSync(path.join(distDir, d.name), { recursive: true })
    .filter(f => typeof f === "string" && f.endsWith(".html")).length;
  const label = tenantLabel(d.name);
  return `    <a href="/${d.name}/" class="tenant-row"><span class="tenant-slug">${label}</span><span class="tenant-count">${count} pages</span><span class="tenant-status">ACTIVE</span></a>`;
}).join("\n");

const rootHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="author" content="Alan Woodyard">
  <meta name="description" content="Notes compiled for the garden fleet by bosun-garden.">
  <meta property="og:title" content="GARDEN // garden.alanwoodyard.com">
  <meta property="og:description" content="Notes compiled for the garden fleet by bosun-garden.">
  <meta property="og:image" content="https://garden.alanwoodyard.com/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:url" content="https://garden.alanwoodyard.com/">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://garden.alanwoodyard.com/og-image.png">
  <title>GARDEN // garden.alanwoodyard.com</title>
  <script defer src="/stats/script.js" data-website-id="4e8e2720-662b-4cda-bdb7-146bcbbf3922" data-host-url="/stats" onerror="this.onerror=null;var s=document.createElement('script');s.defer=true;s.src='https://analytics.alanwoodyard.com/script.js';s.setAttribute('data-website-id','4e8e2720-662b-4cda-bdb7-146bcbbf3922');document.head.appendChild(s);"></script>
  <style>
    :root { --color-ground: #080B0E; --color-surface: #0B0F17; --color-prussian: #07121B; --color-slate: #304C64; --color-chalk: #F8FAFC; --color-paper: #F5F3EC; --color-teal: #26788E; --color-rust: #E2480C; --font-display: "Martian Grotesk", "Inter Variable", system-ui, sans-serif; --font-mono: "Departure Mono", "JetBrains Mono", ui-monospace, monospace; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: var(--color-ground); color: var(--color-chalk); font-family: var(--font-mono); font-size: 13px; line-height: 1.5; padding: 32px 24px; }
    .wrapper { max-width: 960px; margin: 0 auto; }
    header { border: 1px solid var(--color-slate); padding: 16px 20px; margin-bottom: 24px; background: var(--color-surface); }
    .meta-line { display: flex; justify-content: space-between; color: var(--color-paper); font-size: 11px; margin-bottom: 8px; }
    h1 { font-family: var(--font-display); font-size: 15px; font-weight: 600; letter-spacing: 0.05em; color: var(--color-chalk); }
    .subtitle { color: var(--color-paper); font-size: 12px; margin-top: 4px; }
    .tenant-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; }
    .tenant-row { display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; background: var(--color-surface); border: 1px solid var(--color-slate); text-decoration: none; color: var(--color-chalk); }
    .tenant-row:hover { border-color: var(--color-teal); background: var(--color-prussian); }
    .tenant-slug { font-weight: 600; color: var(--color-chalk); }
    .tenant-count { font-size: 11px; color: var(--color-paper); }
    .tenant-status { font-size: 10px; color: var(--color-rust); border: 1px solid var(--color-rust); padding: 2px 6px; }
    footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid var(--color-slate); display: flex; justify-content: space-between; color: var(--color-paper); font-size: 11px; }
    footer a { color: var(--color-teal); text-decoration: none; }
  </style>
</head>
<body>
  <div class="wrapper">
    <header>
      <div class="meta-line"><span>SOVEREIGN ESTATE // DIGITAL GARDEN INGRESS</span><span>NODE: KATY-TX // ORIGIN: garden.alanwoodyard.com</span></div>
      <h1>DIGITAL GARDEN FLEET DIRECTORY</h1>
      <p class="subtitle">Notes compiled for the garden fleet by bosun-garden. Alan Woodyard.</p>
    </header>
    <main class="tenant-grid">\n${tenantCards}\n    </main>
    <footer><span>Alan Woodyard. <a href="https://alanwoodyard.com">alanwoodyard.com</a></span><span>ENGINE: bosun-garden</span></footer>
  </div>
</body>
</html>`;
fs.writeFileSync(path.join(distDir, "index.html"), rootHtml, "utf8");

const notFoundHtml = `<!DOCTYPE html><html><head><title>404</title><script defer src="/stats/script.js" data-website-id="4e8e2720-662b-4cda-bdb7-146bcbbf3922" data-host-url="/stats" onerror="this.onerror=null;var s=document.createElement('script');s.defer=true;s.src='https://analytics.alanwoodyard.com/script.js';s.setAttribute('data-website-id','4e8e2720-662b-4cda-bdb7-146bcbbf3922');document.head.appendChild(s);"></script><style>:root{--color-ground:#080B0E;--color-paper:#F5F3EC;--color-teal:#26788E;--font-mono:"Departure Mono","JetBrains Mono",ui-monospace,monospace;}body{background:var(--color-ground);color:var(--color-paper);font-family:var(--font-mono);font-size:13px;padding:48px;}a{color:var(--color-teal);text-decoration:none;}</style></head><body><p>404. This note is not routed.</p><p style="margin-top:8px;"><a href="/">Return to the garden index</a></p><p>Alan Woodyard</p></body></html>`;
fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf8");

const headers = `/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: interest-cohort=()\n  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload\n\n/*.html\n  Cache-Control: public, max-age=0, must-revalidate\n`;
fs.writeFileSync(path.join(distDir, "_headers"), headers, "utf8");

console.log(">>> [4/4] Deploying to Cloudflare Pages...");
execSync("npx wrangler pages deploy dist --project-name ss-garden-alanwoodyard --branch main --commit-dirty=true", { stdio: "inherit" });
console.log(">>> Deployment pipeline complete.");
