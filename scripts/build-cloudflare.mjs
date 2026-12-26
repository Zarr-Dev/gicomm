import { cp, mkdir, readdir, rm, stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");

const PUBLIC_ROOT_FILES = [
  "index.html",
  "login.html",
  "signup.html",
  "admin.html",
  "dashboard.html",
  "explore.html",
  "messages.html",
  "payment-result.html",
  "policies.html",
  "product.html",
  "profile.html",
  "search.html",
  "wishlist.html",
  "robots.txt",
  "site.webmanifest",
  "manifest.webmanifest",
  "favicon.ico",
];

const PUBLIC_DIRECTORIES = [
  "assets",
  "css",
  "js",
  "config",
  "campaign-templates",
];

async function copyIfPresent(source, destination) {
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

async function listFiles(directory, prefix = "") {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relative = prefix ? prefix + "/" + entry.name : entry.name;
    if (entry.isDirectory()) {
      files.push(...await listFiles(join(directory, entry.name), relative));
    } else if (entry.isFile()) {
      files.push(relative);
    }
  }
  return files;
}

async function build() {
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  const copied = [];
  for (const file of PUBLIC_ROOT_FILES) {
    if (await copyIfPresent(join(ROOT, file), join(DIST, file))) copied.push(file);
  }
  for (const directory of PUBLIC_DIRECTORIES) {
    if (await copyIfPresent(join(ROOT, directory), join(DIST, directory))) {
      copied.push(directory);
    }
  }

  // The mainline snapshot retains a legacy demo-only catalog for source history.
  // It is not part of the current release UI and must never enter public assets.
  await rm(join(DIST, "js", "data"), { recursive: true, force: true });

  const requiredFiles = ["index.html", "login.html", "signup.html"];
  const requiredDirectories = ["assets", "css", "js"];
  const missing = requiredFiles.filter((name) => !copied.includes(name));
  for (const directory of requiredDirectories) {
    if (!copied.includes(directory)) missing.push(directory + "/");
  }
  if (missing.length) {
    throw new Error("Static build is missing required public paths: " + missing.join(", "));
  }

  const files = await listFiles(DIST);
  const forbidden = files.filter((file) =>
    /(^|\/)(server|supabase|docs|scripts|\.github|node_modules|data|tmp)(\/|$)/i.test(file)
    || /(^|\/)(\.env(?:\.|$)|package(?:-lock)?\.json|README(?:\.|$))/i.test(file)
    || /\.(?:sqlite|sqlite-shm|sqlite-wal)$/i.test(file)
  );
  if (forbidden.length) {
    throw new Error("Private or build-only files entered public output: " + forbidden.join(", "));
  }

  process.stdout.write(
    "[Gicomm] Cloudflare static output created: " + files.length +
    " files from " + copied.length + " allowlisted inputs.\n"
  );
  process.stdout.write("[Gicomm] Output directory: dist\n");
}

await build();
