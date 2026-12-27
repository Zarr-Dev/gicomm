import test from "node:test";
import assert from "node:assert/strict";
import { sortMarketplaceProducts } from "../js/core/marketplace-ranking.js";
const now=Date.parse("2026-12-19T00:00:00.000Z");
const products=[{id:"old",title:"Older",price:100,created_at:"2026-11-19T00:00:00.000Z"},{id:"new",title:"Newest",price:200,created_at:"2026-12-18T00:00:00.000Z"},{id:"popular",title:"Popular",price:150,created_at:"2026-12-01T00:00:00.000Z"}];
test("balanced ranking combines freshness and normalized saves without mutating inputs",()=>{const before=products.slice();const result=sortMarketplaceProducts(products,{ranking:{mode:"balanced",recencyWeight:50,popularityWeight:50,freshnessDays:60},popularity:new Map([["old",1],["new",1],["popular",20]]),now});assert.deepEqual(result.map(p=>p.id),["popular","new","old"]);assert.deepEqual(products,before);});
test("newest and popular modes return deterministic ordering",()=>{assert.deepEqual(sortMarketplaceProducts(products,{ranking:{mode:"newest",freshnessDays:365},now}).map(p=>p.id),["new","popular","old"]);assert.deepEqual(sortMarketplaceProducts(products,{ranking:{mode:"popular"},popularity:new Map([["old",10],["new",1],["popular",5]]),now}).map(p=>p.id),["old","popular","new"]);});
test("invalid dates and prices are deterministic and invalid prices remain last",()=>{const list=[{id:"bad",title:"Date A",price:"unknown",created_at:"not-a-date"},{id:"valid",title:"Date B",price:10,created_at:"2026-12-18T00:00:00.000Z"},{id:"none",title:"Date C",price:20,created_at:null},{id:"null-price",title:"Date D",price:null,created_at:null}];assert.deepEqual(sortMarketplaceProducts(list,{sort:"newest",now}).map(p=>p.id),["valid","bad","none","null-price"]);assert.deepEqual(sortMarketplaceProducts(list,{sort:"price-low",now}).map(p=>p.id),["valid","none","bad","null-price"]);assert.deepEqual(sortMarketplaceProducts(list,{sort:"price-high",now}).map(p=>p.id),["none","valid","bad","null-price"]);});
test("equal scores preserve input order and empty popularity is safe",()=>{const list=[{id:"a",title:"Same",price:10},{id:"b",title:"Same",price:10}];assert.deepEqual(sortMarketplaceProducts(list,{popularity:new Map(),now}).map(p=>p.id),["a","b"]);assert.deepEqual(sortMarketplaceProducts(null),[]);});

test("oldest sort places valid earlier publish dates first and invalid dates last",()=>{
  const list=[{id:"new",created_at:"2026-12-18T00:00:00.000Z"},{id:"old",created_at:"2026-11-19T00:00:00.000Z"},{id:"missing",created_at:null}];
  assert.deepEqual(sortMarketplaceProducts(list,{sort:"oldest",now}).map(p=>p.id),["old","new","missing"]);
});
