import { cp, mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const PUBLIC_DIRECTORIES = ["assets", "css", "js", "config", "campaign-templates"];
const PUBLIC_ROOT_FILES = [
  "index.html", "login.html", "signup.html", "admin.html", "dashboard.html",
  "explore.html", "messages.html", "payment-result.html", "policies.html",
  "product.html", "profile.html", "search.html", "wishlist.html",
  "robots.txt", "site.webmanifest", "manifest.webmanifest", "favicon.ico",
];

async function copyIfExists(source, destination) {
  try {
    const info = await stat(source);
    if (!info.isFile() && !info.isDirectory()) return false;
    await cp(source, destination, { recursive: true, force: true });
    return true;
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
}

async function build() {
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  const copied = [];
  for (const file of PUBLIC_ROOT_FILES) {
    if (await copyIfExists(join(ROOT, file), join(DIST, file))) copied.push(file);
  }
  for (const directory of PUBLIC_DIRECTORIES) {
    if (await copyIfExists(join(ROOT, directory), join(DIST, directory))) copied.push(directory + "/");
  }

  const required = ["index.html", "login.html", "signup.html", "js/", "css/", "assets/"];
  const missing = required.filter((item) => !copied.includes(item) && !copied.includes(item + "html"));
  if (missing.length) {
    throw new Error("Static build is missing required public paths: " + missing.join(", "));
  }

  const publicFiles = [];
  async function walk(directory, prefix = "") {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const relative = prefix ? prefix + "/" + entry.name : entry.name;
      if (entry.isDirectory()) await walk(join(directory, entry.name), relative);
      else if (entry.isFile()) publicFiles.push(relative);
    }
  }
  await walk(DIST);

  const forbidden = publicFiles.filter((file) =>
    /(^|\/)(server|supabase|docs|scripts|\.github|node_modules|data|tmp)(\/|$)/i.test(file)
    || /(^|\/)(\.env|\.env\.|package-lock\.json|package\.json|README)/i.test(file)
    || /\.(sqlite|sqlite-shm|sqlite-wal)$/i.test(file)
  );
  if (forbidden.length) throw new Error("Private or build-only files entered the public output: " + forbidden.join(", "));

  process.stdout.write(
    "[Gicomm] Cloudflare static output created: " + publicFiles.length +
    " files across " + copied.length + " public inputs.\n"
  );
  process.stdout.write("[Gicomm] Output directory: dist\n");
}

await build();
