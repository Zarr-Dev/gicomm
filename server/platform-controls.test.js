import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const backend=await readFile(new URL("../server/index.js",import.meta.url),"utf8");
const database=await readFile(new URL("../server/db.js",import.meta.url),"utf8");
const admin=await readFile(new URL("../js/pages/admin.js",import.meta.url),"utf8");
const html=await readFile(new URL("../admin.html",import.meta.url),"utf8");
const storefront=await readFile(new URL("../js/pages/marketplace.js",import.meta.url),"utf8");
test("platform controls support a backward-compatible and validated default sort",()=>{
 assert.match(database,/defaultSort: "recommended"/);
 assert.match(backend,/catalog\.defaultSort\?\?"recommended"/);
 assert.match(backend,/\["recommended","newest","title","price-low","price-high"\]/);
 assert.match(storefront,/catalog\.defaultSort\)[\s\S]*?catalog\.defaultSort:"recommended"/);
});
test("Admin persists catalog sort and validates unique section positions",()=>{
 assert.match(html,/id="catalogDefaultSort"/);
 assert.match(admin,/defaultSort:\$\("catalogDefaultSort"\)\.value/);
 assert.match(admin,/new Set\(sectionOrders\)/);
});
test("configuration and its audit event are written atomically",()=>{
 assert.match(backend,/db\.transaction\(\(\)=>\{[\s\S]*?platform_controls_json[\s\S]*?auditAdminAction\(user\.id,"platform\.controls_updated"/);
});
