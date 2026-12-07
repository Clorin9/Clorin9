const encoder = new TextEncoder();
const noStore = { "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex, nofollow, noarchive", "Referrer-Policy": "no-referrer" };
function deny(status, message, challenge = false) {
  return new Response(message, {status, headers: {...noStore, "Content-Type": "text/plain; charset=utf-8", ...(challenge ? {"WWW-Authenticate": 'Basic realm="SIGPI private", charset="UTF-8"'} : {})}});
}
async function equal(a, b) {
  const [x,y] = await Promise.all([crypto.subtle.digest("SHA-256",encoder.encode(a)),crypto.subtle.digest("SHA-256",encoder.encode(b))]);
  const u=new Uint8Array(x),v=new Uint8Array(y);
  let diff=0;
  for(let i=0;i<u.length;i++) diff |= u[i]^v[i];
  return diff===0;
}
async function authorized(request, env) {
  const header = request.headers.get("Authorization") || "";
  if (!/^Basic [A-Za-z0-9+/]+={0,2}$/i.test(header) || header.length > 2048) return false;
  try {
    const value = atob(header.slice(6));
    return await equal(value, env.SIGPI_PRIVATE_USER + ":" + env.SIGPI_PRIVATE_PASSWORD);
  } catch { return false; }
}
function protect(response) {
  const headers = new Headers(response.headers);
  for(const [key,value] of Object.entries(noStore)) headers.set(key,value);
  headers.set("Vary", "*");
  headers.set("X-Frame-Options", "DENY");
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
export default {
  async fetch(request, env) {
    if (new URL(request.url).protocol !== "https:") return deny(403,"HTTPS required");
    if (typeof env.SIGPI_PRIVATE_USER !== "string" || !/^[!-~]{1,128}$/.test(env.SIGPI_PRIVATE_USER) || env.SIGPI_PRIVATE_USER.includes(":") || typeof env.SIGPI_PRIVATE_PASSWORD !== "string" || !/^[!-~]{32,256}$/.test(env.SIGPI_PRIVATE_PASSWORD)) {
      return deny(503,"Private access is not configured");
    }
    if (!(await authorized(request, env))) return deny(401,"Authentication required",true);
    if (!["GET","HEAD"].includes(request.method)) return deny(405,"Method not allowed");
    const headers = new Headers(request.headers);
    headers.delete("Authorization");
    const clean = new Request(request,{headers});
    const url = new URL(request.url);
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) return deny(404,"API not available");
    const response = await env.ASSETS.fetch(clean);
    const acceptsHtml = request.headers.get("accept")?.includes("text/html");
    if (response.status !== 404 || !acceptsHtml) return protect(response);
    url.pathname="/index.html";
    url.search="";
    return protect(await env.ASSETS.fetch(new Request(url,clean)));
  },
};
