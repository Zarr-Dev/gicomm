#!/usr/bin/env node
/**
 * Read-only inventory for the legacy Gicomm SQLite database.
 *
 * This script never inserts, updates, deletes, vacuums, checkpoints, or alters
 * the SQLite database. It reports schema metadata and row counts only.
 * Media file hashes are optional; file contents are never included in output.
 *
 * Usage:
 *   node scripts/sqlite-migration-inventory.mjs --db ./data/gicomm.sqlite --media-dir ./data/media --out ./migration-inventory.json
 *
 * Add --include-media-manifest only when an object-level path/hash manifest is
 * needed. Review that manifest locally before sharing because paths may be
 * identifying even though file contents are not included.
 */

import Database from "better-sqlite3";
import {
  createHash,
} from "node:crypto";
import {
  createReadStream,
  existsSync,
  lstatSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import {
  basename,
  extname,
  join,
  relative,
  resolve,
} from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = resolve(fileURLToPath(new URL(".", import.meta.url)));
const ROOT_DIR = resolve(SCRIPT_DIR, "..");

function parseArgs(argv) {
  const options = {
    db: process.env.DATABASE_PATH || join(ROOT_DIR, "data", "gicomm.sqlite"),
    mediaDir: process.env.GICOMM_MEDIA_DIR || join(ROOT_DIR, "data", "media"),
    out: "",
    includeMediaManifest: false,
    help: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--help" || argument === "-h") {
      options.help = true;
    } else if (argument === "--include-media-manifest") {
      options.includeMediaManifest = true;
    } else if (["--db", "--media-dir", "--out"].includes(argument)) {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) {
        throw new Error("Missing value after " + argument);
      }
      index += 1;
      if (argument === "--db") options.db = value;
      if (argument === "--media-dir") options.mediaDir = value;
      if (argument === "--out") options.out = value;
    } else {
      throw new Error("Unknown argument: " + argument);
    }
  }

  options.db = resolve(options.db);
  options.mediaDir = resolve(options.mediaDir);
  if (options.out) options.out = resolve(options.out);
  return options;
}

function printHelp() {
  process.stdout.write(
    [
      "Gicomm SQLite read-only inventory",
      "",
      "Options:",
      "  --db PATH                    SQLite database path",
      "  --media-dir PATH             Media directory to inventory",
      "  --out PATH                   Write JSON report to PATH (otherwise stdout)",
      "  --include-media-manifest     Include relative path, size, and SHA-256 per file",
      "  --help                       Show this help",
      "",
      "The SQLite connection is opened in read-only mode. No row values are exported.",
      "",
    ].join("\n"),
  );
}

function quoteIdentifier(identifier) {
  return '"' + String(identifier).replaceAll('"', '""') + '"';
}

function hashFile(filePath) {
  return new Promise((resolvePromise, rejectPromise) => {
    const hash = createHash("sha256");
    const stream = createReadStream(filePath);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("error", rejectPromise);
    stream.on("end", () => resolvePromise(hash.digest("hex")));
  });
}

async function walkFiles(rootPath, currentPath = rootPath) {
  const entries = readdirSync(currentPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const absolutePath = join(currentPath, entry.name);
    const details = lstatSync(absolutePath);

    // Do not follow symbolic links: their target may be outside the media root.
    if (details.isSymbolicLink()) continue;
    if (details.isDirectory()) {
      files.push(...await walkFiles(rootPath, absolutePath));
    } else if (details.isFile()) {
      files.push({
        absolutePath,
        relativePath: relative(rootPath, absolutePath).split("\\").join("/"),
        bytes: details.size,
      });
    }
  }

  return files;
}

async function inventoryMedia(mediaPath, includeManifest) {
  if (!existsSync(mediaPath)) {
    return {
      present: false,
      note: "Media directory not found at the supplied path.",
      fileCount: 0,
      totalBytes: 0,
      byExtension: {},
      manifest: includeManifest ? [] : undefined,
    };
  }

  const rootStat = statSync(mediaPath);
  if (!rootStat.isDirectory()) {
    throw new Error("Media path is not a directory: " + basename(mediaPath));
  }

  const files = await walkFiles(mediaPath);
  const byExtension = {};
  let totalBytes = 0;
  const manifest = [];

  for (const file of files) {
    totalBytes += file.bytes;
    const extension = (extname(file.relativePath).toLowerCase() || "[no extension]").slice(0, 24);
    byExtension[extension] = (byExtension[extension] || 0) + 1;

    if (includeManifest) {
      manifest.push({
        path: file.relativePath,
        bytes: file.bytes,
        sha256: await hashFile(file.absolutePath),
      });
    }
  }

  return {
    present: true,
    fileCount: files.length,
    totalBytes,
    byExtension,
    ...(includeManifest ? { manifest } : {}),
  };
}

function listIndexes(db, tableName) {
  const rows = db.prepare("PRAGMA index_list(" + quoteIdentifier(tableName) + ")").all();
  return rows.map((index) => ({
    name: index.name,
    unique: Boolean(index.unique),
    origin: index.origin,
    partial: Boolean(index.partial),
    columns: db.prepare("PRAGMA index_info(" + quoteIdentifier(index.name) + ")")
      .all()
      .map((column) => column.name)
      .filter(Boolean),
  }));
}

function inspectDatabase(dbPath) {
  if (!existsSync(dbPath)) {
    throw new Error("SQLite database file not found. Supply the correct --db path.");
  }

  const initialStat = statSync(dbPath);
  const db = new Database(dbPath, {
    readonly: true,
    fileMustExist: true,
    timeout: 5000,
  });

  try {
    db.pragma("query_only = ON");
    const integrityRows = db.pragma("quick_check");
    const integrity = integrityRows.map((row) => Object.values(row)[0]);
    const tableRows = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    ).all();

    const tables = tableRows.map(({ name }) => {
      const quoted = quoteIdentifier(name);
      const columns = db.prepare("PRAGMA table_info(" + quoted + ")").all().map((column) => ({
        name: column.name,
        type: column.type,
        notNull: Boolean(column.notnull),
        defaultValue: column.dflt_value,
        primaryKeyOrder: column.pk,
      }));
      const foreignKeys = db.prepare("PRAGMA foreign_key_list(" + quoted + ")").all().map((key) => ({
        id: key.id,
        sequence: key.seq,
        referencedTable: key.table,
        fromColumn: key.from,
        toColumn: key.to,
        onUpdate: key.on_update,
        onDelete: key.on_delete,
      }));
      const rowCount = db.prepare("SELECT COUNT(*) AS count FROM " + quoted).get().count;

      return {
        name,
        rowCount,
        columns,
        indexes: listIndexes(db, name),
        foreignKeys,
      };
    });

    const foreignKeyViolations = db.pragma("foreign_key_check");
    const sidecars = [dbPath + "-wal", dbPath + "-shm"]
      .filter((path) => existsSync(path))
      .map((path) => ({
        name: basename(path),
        bytes: statSync(path).size,
      }));

    return {
      generatedAt: new Date().toISOString(),
      database: {
        fileName: basename(dbPath),
        bytes: initialStat.size,
        integrity: integrity.length === 1 && integrity[0] === "ok" ? "ok" : integrity,
        tableCount: tables.length,
        tables,
        foreignKeyViolationCount: foreignKeyViolations.length,
        foreignKeyViolations: foreignKeyViolations.slice(0, 100).map((row) => ({
          table: row.table,
          parent: row.parent,
          foreignKeyId: row.fkid,
        })),
        sqliteSidecars: sidecars,
      },
      privacy: {
        rowValuesExported: false,
        passwordsExported: false,
        sessionTokensExported: false,
        messageBodiesExported: false,
        paymentSecretsExported: false,
        mediaContentsExported: false,
      },
    };
  } finally {
    db.close();
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  if (options.out && options.out === options.db) {
    throw new Error("The output file must not overwrite the SQLite database.");
  }

  const report = inspectDatabase(options.db);
  report.media = await inventoryMedia(options.mediaDir, options.includeMediaManifest);

  const serialized = JSON.stringify(report, null, 2) + "\n";
  if (options.out) {
    writeFileSync(options.out, serialized, { encoding: "utf8", flag: "wx" });
    process.stdout.write("Inventory written to " + basename(options.out) + "\n");
  } else {
    process.stdout.write(serialized);
  }
}

main().catch((error) => {
  process.stderr.write("[Gicomm inventory] " + (error?.message || String(error)) + "\n");
  process.exitCode = 1;
});
