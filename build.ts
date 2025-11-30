import fs from "fs";
import path from "path";
import extract from "extract-zip";
import { Readable } from "stream";
import { fileURLToPath } from "url";
import { build } from "esbuild";
import { renderToHtml } from "./src/renderer.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ZIP_URL = "https://nodejs-serverless-function-express-three-liard.vercel.app/src.zip"; // TODO: Set this
const inputDir = "input";
const distDir = "dist";
const tempZipPath = path.join(__dirname, "temp.zip");

async function downloadZip() {
  console.log("📥 Downloading ZIP...");
  const res = await fetch(ZIP_URL, { headers: { "User-Agent": "Mozilla/5.0" } });

  if (!res.ok) throw new Error("Download failed: " + res.status);

  const fileStream = fs.createWriteStream(tempZipPath);
  const nodeStream = Readable.fromWeb(res.body);

  await new Promise((resolve, reject) => {
    nodeStream.pipe(fileStream);
    nodeStream.on("error", reject);
    fileStream.on("finish", resolve);
  });
}

async function extractZip() {
  console.log("📦 Extracting ZIP...");
  if (!fs.existsSync(inputDir)) fs.mkdirSync(inputDir, { recursive: true });
  await extract(tempZipPath, { dir: path.resolve(inputDir) });
  fs.unlinkSync(tempZipPath);
}

function findTsx(dir, list = []) {
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) findTsx(full, list);
    else if (full.endsWith(".js")) list.push(full);
  }
  return list;
}

async function compile(files) {
  await build({
    entryPoints: files,
    bundle: false,
    format: "esm",
    outdir: distDir,
    jsx: "automatic",
    jsxImportSource: "hono/jsx"
  });
}

async function renderAll() {
  console.log({ distDir })
  const jsFiles = findTsx(distDir);

  console.log("🖥️  Rendering to HTML...");

  console.log("   → Found files:", jsFiles);

  for (const f of jsFiles) {
    const mod = await import(`./${f}`);
    console.log("   → Imported:", f);
    const Component = mod.default;
    if (!Component) continue;

    const html = await renderToHtml(Component);
    console.log("   → Rendered:", html);
    const output = f.replace(".js", ".html");

    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, html);
    console.log("✔ Rendered:", output);
  }
}

(async () => {
  try {
    console.time("DOWNLOAD");
    await downloadZip();
    console.timeEnd("DOWNLOAD");

    console.time("EXTRACT");
    await extractZip();
    console.timeEnd("EXTRACT");

    console.time("BUILD");
    const tsxFiles = findTsx(inputDir);
    await compile(tsxFiles);
    console.timeEnd("BUILD");

    console.time("RENDER");
    await renderAll();
    console.timeEnd("RENDER");

    console.log("🎉 Build completed successfully!");
  } catch (err) {
    console.error("❌ Build failed:", err);
  }
})();
