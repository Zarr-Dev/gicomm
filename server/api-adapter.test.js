import test from "node:test";
import assert from "node:assert/strict";
import { buildApiRequestOptions } from "../js/adapters/api.js";
test("API request options preserve standard headers when custom headers are supplied",()=>{const options=buildApiRequestOptions({method:"POST",body:"{}",headers:{"X-Gicomm-View-Mode":"compact"}});assert.equal(options.credentials,"same-origin");assert.equal(options.headers.Accept,"application/json");assert.equal(options.headers["Content-Type"],"application/json");assert.equal(options.headers["X-Gicomm-View-Mode"],"compact");});
test("API request options retain caller credentials and omit content type without a body",()=>{const options=buildApiRequestOptions({method:"GET",credentials:"include",headers:{"X-Trace-Id":"test-123"}});assert.equal(options.credentials,"include");assert.equal(options.headers.Accept,"application/json");assert.equal(options.headers["Content-Type"],undefined);assert.equal(options.headers["X-Trace-Id"],"test-123");});
