import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import test from "node:test";
import worker from "../worker/index.js";
const user="test-owner", password="test-only-password-0123456789-abcdef";
const auth="Basic "+Buffer.from(user+":"+password).toString("base64");
function setup() {
  const calls=[];
  const env={SIGPI_PRIVATE_USER:user,SIGPI_PRIVATE_PASSWORD:password,ASSETS:{fetch:async request=>{
    const url=new URL(request.url); calls.push(url.pathname+url.search);
    assert.equal(request.headers.get("authorization"),null);
    return new Response(url.pathname==="/index.html"?"app":url.pathname==="/assets/app.js"?"asset":"missing",{status:["/index.html","/assets/app.js"].includes(url.pathname)?200:404});
  }}};
  return {calls,env};
}
function req(path,headers={},method="GET") { return new Request("https://example.test"+path,{headers,method}); }
test("unconfigured deployment fails closed without reading assets",async()=>{
  const {env,calls}=setup(); delete env.SIGPI_PRIVATE_PASSWORD;
  assert.equal((await worker.fetch(req("/",{authorization:auth}),env)).status,503);
  assert.deepEqual(calls,[]);
});
test("anonymous or invalid requests cannot read any asset or route",async()=>{
  const {env,calls}=setup();
  for(const path of ["/","/index.html","/assets/app.js","/flow","/api/secret"]){
    for(const headers of [{},{authorization:"Basic "+Buffer.from("wrong:wrong").toString("base64")}]){
      const r=await worker.fetch(req(path,headers),env);
      assert.equal(r.status,401); assert.match(r.headers.get("www-authenticate"),/^Basic /);
      assert.match(r.headers.get("cache-control"),/no-store/);
    }
  }
  assert.deepEqual(calls,[]);
});
test("authorized assets are served without caching or credential forwarding",async()=>{
  const {env,calls}=setup();
  const r=await worker.fetch(req("/assets/app.js",{authorization:auth}),env);
  assert.equal(r.status,200); assert.equal(await r.text(),"asset");
  assert.match(r.headers.get("cache-control"),/no-store/);
  assert.equal(r.headers.get("x-frame-options"),"DENY");
  assert.deepEqual(calls,["/assets/app.js"]);
});
test("authorized SPA routes retain fallback",async()=>{
  const {env,calls}=setup();
  const r=await worker.fetch(req("/flow?source=share",{authorization:auth,accept:"text/html"}),env);
  assert.equal(r.status,200); assert.equal(await r.text(),"app");
  assert.deepEqual(calls,["/flow?source=share","/index.html"]);
});
test("API, writes, and insecure transport are denied without assets",async()=>{
  const {env,calls}=setup();
  assert.equal((await worker.fetch(req("/api/missing",{authorization:auth}),env)).status,404);
  assert.equal((await worker.fetch(req("/flow",{authorization:auth},"POST"),env)).status,405);
  assert.equal((await worker.fetch(new Request("http://example.test/",{headers:{authorization:auth}}),env)).status,403);
  assert.deepEqual(calls,[]);
});
test("emits files required by Sites packaging",async()=>{
  for(const file of ["../dist/client/index.html","../dist/server/index.js","../dist/.openai/hosting.json"]) await access(new URL(file,import.meta.url));
});
