import worker from "./src/index.js";
import assert from "node:assert/strict";

const originalFetch = globalThis.fetch;
globalThis.fetch = async (url) => {
  if (String(url).includes("api.telegram.org")) return new Response(JSON.stringify({ok:true}), {status:200});
  if (String(url).includes("api.resend.com")) return new Response(JSON.stringify({id:"test"}), {status:200});
  throw new Error("Unexpected outbound URL");
};
const env = {ALLOWED_ORIGIN:"https://tairvaleevfreelance.ru",TELEGRAM_BOT_TOKEN:"test-token",TELEGRAM_CHAT_ID:"123",RESEND_API_KEY:"test-key",CONTACT_EMAIL:"owner@example.com",FROM_EMAIL:"FORMA <forms@example.com>"};
const request = body => new Request("https://worker.test/", {method:"POST",headers:{Origin:env.ALLOWED_ORIGIN,"Content-Type":"application/json"},body:JSON.stringify(body)});
try {
  const badOrigin = await worker.fetch(new Request("https://worker.test/", {method:"POST",headers:{Origin:"https://evil.example","Content-Type":"application/json"},body:"{}"}), env);
  assert.equal(badOrigin.status,403);
  const invalid = await worker.fetch(request({name:"",contact:"",service:"",brief:""}), env);
  assert.equal(invalid.status,400);
  const good = await worker.fetch(request({name:"Test",contact:"test@example.com",service:"Website",brief:"A multi-page website"}), env);
  assert.equal(good.status,200);
  const result = await good.json();
  assert.equal(result.channels.telegram,true);
  assert.equal(result.channels.email,true);
  console.log("Worker smoke tests passed: CORS, validation, Telegram + Email delivery.");
} finally { globalThis.fetch = originalFetch; }
