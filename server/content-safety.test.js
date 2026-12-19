import test from "node:test";
import assert from "node:assert/strict";
import { inspectMarketplaceContent } from "../js/core/content-safety.js";

test("accepts neutral marketplace copy",()=>{
  const result=inspectMarketplaceContent({title:"Productivity workspace template",description:"Organize projects, notes, and files in one clear dashboard."});
  assert.equal(result.safe,true);
});

test("detects direct Indonesian and English threats",()=>{
  assert.equal(inspectMarketplaceContent({description:"Saya akan membunuh kamu jika tidak membayar."}).safe,false);
  assert.equal(inspectMarketplaceContent({body:"I will hurt you if you do not comply."}).safe,false);
});

test("checks nested included-file metadata",()=>{
  assert.equal(inspectMarketplaceContent({included_files:[{path:"Root/Child/Leaf.txt",detail:"Kamu akan saya bunuh"}]}).safe,false);
});
