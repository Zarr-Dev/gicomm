import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { randomInt } from "node:crypto";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inspectMarketplaceContent } from "../js/core/content-safety.js";

const port = 33000 + randomInt(9000);
const databasePath = join(tmpdir(),"gicomm-product-experience-"+process.pid+"-"+port+".sqlite");
const mediaDirectory = join(tmpdir(),"gicomm-product-experience-media-"+process.pid+"-"+port);
const base = "http://127.0.0.1:"+port;
let server;

async function request(path,{method="GET",cookie="",body}={}) {
  const response = await fetch(base+path,{
    method,
    headers:{
      ...(body!==undefined?{"Content-Type":"application/json"}:{}),
      ...(cookie?{Cookie:cookie}:{})
    },
    body:body!==undefined?JSON.stringify(body):undefined
  });
  return {
    response,
    payload:await response.json().catch(()=>null),
    cookie:response.headers.get("set-cookie")?.split(";")[0]||""
  };
}

async function ready() {
  for(let attempt=0;attempt<60;attempt++){
    try{
      const result=await request("/api/health");
      if(result.response.ok) return;
    }catch{}
    await delay(100);
  }
  throw new Error("Gicomm API did not start for product experience tests.");
}

test("product details, content moderation, safe file metadata, and authenticated reviews",async(t)=>{
  server=spawn(process.execPath,["server/index.js"],{
    cwd:process.cwd(),
    env:{
      ...process.env,
      NODE_ENV:"test",
      PORT:String(port),
      DATABASE_PATH:databasePath,
      GICOMM_MEDIA_DIR:mediaDirectory,
      GOOGLE_CLIENT_ID:"",
      GICOMM_ADMIN_EMAIL:"admin-product-test@example.test",
      GICOMM_ADMIN_PASSWORD:"Gicomm-Admin-Test-2026!"
    },
    stdio:"ignore"
  });

  t.after(async()=>{
    if(server&&server.exitCode===null){
      await new Promise((resolve)=>{server.once("exit",resolve);server.kill("SIGTERM");});
    }
    for(const suffix of ["","-shm","-wal"]){
      try{rmSync(databasePath+suffix,{force:true});}catch{}
    }
    try{rmSync(mediaDirectory,{recursive:true,force:true});}catch{}
  });

  await ready();

  assert.equal(inspectMarketplaceContent("ancaman").blocked,false,
    "a neutral isolated word must not be blocked without risky context");
  assert.equal(inspectMarketplaceContent("Saya akan mencelakai orang").blocked,true,
    "a contextual direct threat should be blocked");

  const adminLogin=await request("/api/auth/login",{
    method:"POST",
    body:{email:"admin-product-test@example.test",password:"Gicomm-Admin-Test-2026!"}
  });
  assert.equal(adminLogin.response.status,200);
  const adminCookie=adminLogin.cookie;

  const seller=await request("/api/auth/register",{
    method:"POST",
    body:{email:"seller-product-test@example.test",password:"Gicomm-Seller-Test-2026!",display_name:"Seller Product Test",account_type:"seller"}
  });
  assert.equal(seller.response.status,201);
  const sellerCookie=seller.cookie;
  const sellerId=seller.payload.data.user.id;

  const buyer=await request("/api/auth/register",{
    method:"POST",
    body:{email:"buyer-product-test@example.test",password:"Gicomm-Buyer-Test-2026!",display_name:"Buyer Product Test",account_type:"buyer"}
  });
  assert.equal(buyer.response.status,201);
  const buyerCookie=buyer.cookie;

  const categories=await request("/api/data/categories",{
    method:"POST",
    body:{action:"select",columns:"id,slug",filters:[{column:"slug",op:"eq",value:"applications"}]}
  });
  const types=await request("/api/data/product_types",{
    method:"POST",
    body:{action:"select",columns:"id,slug",filters:[{column:"slug",op:"eq",value:"software"}]}
  });
  const categoryId=categories.payload.data[0].id;
  const typeId=types.payload.data[0].id;

  const rejected=await request("/api/data/products",{
    method:"POST",
    cookie:sellerCookie,
    body:{action:"insert",payload:{
      product_type_id:typeId,category_id:categoryId,title:"Threat Example Listing",
      slug:"threat-example-listing",description:"Saya akan mencelakai orang.",
      details:"",price:0,currency:"IDR"
    }}
  });
  assert.equal(rejected.response.status,422);
  assert.equal(rejected.payload.error.code,"CONTENT_POLICY_REJECTED");

  const created=await request("/api/data/products",{
    method:"POST",
    cookie:sellerCookie,
    body:{action:"insert",returning:true,columns:"id,seller_id,title,description,details,price,status",payload:{
      seller_id:"must-be-ignored",
      product_type_id:typeId,category_id:categoryId,title:"Digital Learning Kit",
      slug:"digital-learning-kit",description:"A concise product overview.",
      details:"A longer explanation with included formats, compatibility, license and support scope.",
      price:25000,currency:"IDR"
    }}
  });
  assert.equal(created.response.status,201);
  const productId=created.payload.data.id;
  assert.equal(created.payload.data.details,"A longer explanation with included formats, compatibility, license and support scope.");
  assert.equal(created.payload.data.seller_id,sellerId);

  const submitted=await request("/api/data/products",{
    method:"POST",
    cookie:sellerCookie,
    body:{action:"update",filters:[{column:"id",op:"eq",value:productId}],payload:{status:"pending_review"}}
  });
  assert.equal(submitted.response.status,200);

  const queue=await request("/api/data/product_revisions",{
    method:"POST",
    cookie:adminCookie,
    body:{action:"select",columns:"id,product_id,proposed_details,status"}
  });
  assert.equal(queue.response.status,200);
  assert.equal(queue.payload.data.length,1);
  assert.equal(queue.payload.data[0].proposed_details,"A longer explanation with included formats, compatibility, license and support scope.");

  const approved=await request("/api/data/product_revisions",{
    method:"POST",
    cookie:adminCookie,
    body:{action:"update",filters:[{column:"id",op:"eq",value:queue.payload.data[0].id}],payload:{status:"approved",review_note:"Listing ditinjau."}}
  });
  assert.equal(approved.response.status,200);

  const publicProduct=await request("/api/data/products",{
    method:"POST",
    body:{action:"select",columns:"id,title,description,details,status",filters:[{column:"id",op:"eq",value:productId}]}
  });
  assert.equal(publicProduct.response.status,200);
  assert.equal(publicProduct.payload.data[0].status,"published");
  assert.match(publicProduct.payload.data[0].details,/compatibility/);

  const review=await request("/api/data/product_reviews",{
    method:"POST",
    cookie:buyerCookie,
    body:{action:"insert",returning:true,columns:"id,product_id,reviewer_name,rating,title,body,status,created_at",payload:{
      product_id:productId,rating:5,title:"Informasi jelas",
      body:"Informasi produk tersusun rapi dan mudah dipahami."
    }}
  });
  assert.equal(review.response.status,201);
  assert.equal(review.payload.data.reviewer_name,"Buyer Product Test");
  assert.equal(review.payload.data.status,"published");

  const duplicate=await request("/api/data/product_reviews",{
    method:"POST",
    cookie:buyerCookie,
    body:{action:"insert",payload:{product_id:productId,rating:4,title:"Ulasan kedua",body:"Saya mencoba mengirim ulasan kedua dari akun yang sama."}}
  });
  assert.equal(duplicate.response.status,409);
  assert.equal(duplicate.payload.error.code,"REVIEW_EXISTS");

  const publicReviews=await request("/api/data/product_reviews",{
    method:"POST",
    body:{action:"select",columns:"id,product_id,reviewer_name,rating,title,body,status",filters:[{column:"product_id",op:"eq",value:productId}]}
  });
  assert.equal(publicReviews.response.status,200);
  assert.equal(publicReviews.payload.data.length,1);

  const hidden=await request("/api/data/product_reviews",{
    method:"POST",
    cookie:adminCookie,
    body:{action:"update",filters:[{column:"id",op:"eq",value:review.payload.data.id}],payload:{status:"hidden"}}
  });
  assert.equal(hidden.response.status,200);

  const hiddenPublic=await request("/api/data/product_reviews",{
    method:"POST",
    body:{action:"select",columns:"id,product_id,status",filters:[{column:"product_id",op:"eq",value:productId}]}
  });
  assert.equal(hiddenPublic.response.status,200);
  assert.equal(hiddenPublic.payload.data.length,0);

  const fileTree=await request("/api/data/product_files",{
    method:"POST",
    body:{action:"select",columns:"id,product_id,relative_path,file_name,mime_type,size_bytes,version",filters:[{column:"product_id",op:"eq",value:productId}]}
  });
  assert.equal(fileTree.response.status,200,"public file-tree metadata read must not require Admin");
  assert.deepEqual(fileTree.payload.data,[]);
});
