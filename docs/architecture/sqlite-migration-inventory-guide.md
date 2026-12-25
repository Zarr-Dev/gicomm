# Read-only SQLite Inventory Guide

Use this guide to create the source-side baseline required before importing any Gicomm data into Supabase.

## Why this is needed

The repository contains the SQLite schema and backend code, but it does not contain the actual SQLite database file or its persistent media directory. The migration therefore cannot safely infer source row counts from source code alone.

The inventory script reports:
- table names and row counts;
- column definitions and primary-key order;
- index names, uniqueness, and indexed columns;
- foreign-key relationships and violations;
- SQLite quick_check result and WAL/SHM sidecar presence;
- media file count, total bytes, and extension counts;
- optional per-file relative path, size, and SHA-256 manifest.

It does not select or export user row values, password hashes, session tokens, message bodies, payment data, or media contents.

## Windows PowerShell

Run these commands from the Gicomm repository root.

1. Stop the local Gicomm backend so no process is writing to SQLite during the inventory. Do not delete or rename the database, WAL, or SHM files.
2. Confirm the SQLite file path. The default is data/gicomm.sqlite unless DATABASE_PATH is set.
3. Run:

    node scripts/sqlite-migration-inventory.mjs --db .\\data\\gicomm.sqlite --media-dir .\\data\\media --out .\\gicomm-sqlite-inventory.json

If the database lives at a different path, replace the value after --db. If media is stored elsewhere, replace the value after --media-dir. If the backend uses no local media directory, the report records that directory as absent.

4. Open gicomm-sqlite-inventory.json and inspect the integrity result and any foreign-key violation count. Do not send a full database backup or media files into chat.

## Optional file-level media manifest

To compare every source media object with its destination object after a future copy, add --include-media-manifest:

    node scripts/sqlite-migration-inventory.mjs --db .\\data\\gicomm.sqlite --media-dir .\\data\\media --out .\\gicomm-sqlite-inventory-private.json --include-media-manifest

This records relative filenames and SHA-256 hashes, but filenames/paths may reveal private information. Keep that report private and share only after reviewing and redacting paths. The script never reads media content into the report.

## What to share for the next migration step

Share only the inventory JSON without the optional media manifest, after confirming that it contains no unexpected local path information. It contains schema metadata and aggregate row counts, not database row contents.

If the database file is on a hosted persistent disk that is not accessible from the local checkout, do not download it to an untrusted location. Use an approved secure export/backup route and run the inventory on a trusted environment with read-only access.
