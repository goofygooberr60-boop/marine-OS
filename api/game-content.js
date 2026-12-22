import { Readable } from "node:stream";

const PLAYER_HOST = "marine-os-player-limsgames.vercel.app";
const HOST = "marine-os-main.vercel.app";
const ROOT = "https://raw.githubusercontent.com/";
const MIME = {
  ".html":"text/html; charset=utf-8",".htm":"text/html; charset=utf-8",
  ".js":"text/javascript; charset=utf-8",".mjs":"text/javascript; charset=utf-8",
  ".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",
  ".wasm":"application/wasm",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",
  ".jpeg":"image/jpeg",".gif":"image/gif",".webp":"image/webp",".ico":"image/x-icon",
  ".mp3":"audio/mpeg",".ogg":"audio/ogg",".wav":"audio/wav",".mp4":"video/mp4",
  ".webm":"video/webm",".woff":"font/woff",".woff2":"font/woff2",".ttf":"font/ttf",
  ".otf":"font/otf",".txt":"text/plain; charset=utf-8",".xml":"application/xml",
  ".data":"application/octet-stream",".unityweb":"application/octet-stream",
  ".mem":"application/octet-stream",".bin":"application/octet-stream",".map":"application/json"
};

function pathFromRequest(req) {
  const fromQuery = req.query && req.query.path;
  if (Array.isArray(fromQuery) && fromQuery.length) return fromQuery.join("/");
  if (typeof fromQuery === "string" && fromQuery) return fromQuery;
  const pathname = new URL(req.url || "/", "https://" + HOST).pathname;
  return pathname.replace(/^\/api\/game-content\/?/, "");
}

function safeSegments(input) {
  let value;
  try { value = decodeURIComponent(String(input || "")); } catch { return null; }
  if (!value || value.length > 900 || value.includes("\\") || value.includes("\0")) return null;
  const parts = value.split("/");
  if (parts.some(part => !part || part === "." || part === ".." || part.length > 220)) return null;
  if (parts.some(part => /[\u0000-\u001f\u007f?#]/.test(part))) return null;
  return parts;
}

function resolveSource(parts) {
  if (parts.length === 2 && parts[0] === "catalog" && parts[1] === "gn-math.json") {
    return { provider:"catalog", url:ROOT + "gn-math/assets/main/zones.json", ext:".json" };
  }
  if (parts[0] === "gn-math" && parts.length > 1) {
    if (/^(?:205|294|312|544|659|720|871)(?:-|\.)/i.test(parts[1])) return null;
    return { provider:"gn-math", url:ROOT + "gn-math/html/main/" + parts.slice(1).map(encodeURIComponent).join("/"), ext:extension(parts) };
  }
  if (parts[0] === "gn-covers" && parts.length > 1) {
    return { provider:"image", url:ROOT + "gn-math/covers/main/" + parts.slice(1).map(encodeURIComponent).join("/"), ext:extension(parts) };
  }
  if (parts[0] === "seraph" && parts.length > 1) {
    return { provider:"seraph", url:ROOT + "a456pur/seraph/main/" + parts.slice(1).map(encodeURIComponent).join("/"), ext:extension(parts) };
  }
  return null;
}

function extension(parts) {
  const name = parts[parts.length - 1] || "";
  // One GN Math entry uses a suffixed filename but contains a complete page.
  if (/\.html-[a-z]$/i.test(name)) return ".html";
  const dot = name.lastIndexOf(".");
  return dot < 0 ? "" : name.slice(dot).toLowerCase();
}

function rewriteHtml(source, provider) {
  let html = source;
  // Preserve the game's base URL. Relative scripts, art and audio depend on it.
  // Remove catalog-wide ad injectors and analytics without altering game scripts.
  html = html.replace(/<script\b[^>]*\bdata-r=["'](?:c7a94e|19cc42)["'][^>]*>[\s\S]*?<\/script\s*>/gi, "");
  html = html.replace(/<script\b[^>]*\bsrc=["']https:\/\/www\.googletagmanager\.com\/gtag\/js[^"']*["'][^>]*>[\s\S]*?<\/script\s*>/gi, "");
  html = html.replace(/<script[^>]*>\s*window\.dataLayer\s*=[^<]*?gtag\([^<]*?<\/script\s*>/gi, "");
  if (provider === "gn-math") {
    html = html.replaceAll("https://raw.githubusercontent.com/gn-math/html/main/", "/game-content/gn-math/");
    html = html.replaceAll("https://cdn.jsdelivr.net/gh/gn-math/html@main/", "/game-content/gn-math/");
  }
  if (provider === "seraph") {
    const base = "/game-content/seraph/";
    html = html.replaceAll("https://raw.githubusercontent.com/a456pur/seraph/main/", base);
    html = html.replaceAll("https://cdn.jsdelivr.net/gh/a456pur/seraph@main/", base);
    html = html.replaceAll("https://seraph.reveriestudios.online/games/", base + "games/");
    html = html.replaceAll("https://seraph.reveriestudios.online/storage/", base + "storage/");
    html = html.replaceAll("https://seraph.reveriestudios.online/images/", base + "images/");
    html = html.replace(/(\b(?:src|href|poster|data-src)\s*=\s*["'])\/(storage|images|games|Build|TemplateData|StreamingAssets)\/([^"']*)(["'])/gi,
      (_match, before, bucket, tail, quote) => before + base + bucket + "/" + tail + quote);
    html = html.replace(/url\(\s*["']?\/(storage|images|games|Build|TemplateData|StreamingAssets)\/([^)"']*)["']?\s*\)/gi,
      (_match, bucket, tail) => "url(" + base + bucket + "/" + tail + ")");
  }
  return html;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Range, Content-Type");
  res.setHeader("Access-Control-Expose-Headers", "Accept-Ranges, Content-Length, Content-Range, Content-Type");
  if (req.method === "OPTIONS") { res.statusCode = 204; res.end(); return; }
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.statusCode = 405;
    res.end("Method not allowed");
    return;
  }
  const parts = safeSegments(pathFromRequest(req));
  const source = parts && resolveSource(parts);
  if (!source) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("Game file not found");
    return;
  }

  const isPage = [".html", ".htm", ".svg"].includes(source.ext);
  if (isPage && process.env.VERCEL && req.headers.host !== PLAYER_HOST) {
    res.setHeader("Location", "https://" + PLAYER_HOST + "/game-content/" + parts.map(encodeURIComponent).join("/"));
    res.setHeader("Cache-Control", "no-store");
    res.statusCode = 307;
    res.end();
    return;
  }

  try {
    const headers = { "User-Agent":"MarineOS game catalog (public upstream assets)", "Accept-Encoding":"identity" };
    if (req.headers.range && /^bytes=\d*-\d*$/.test(req.headers.range)) headers.Range = req.headers.range;
    const upstream = await fetch(source.url, { method:req.method, headers, redirect:"follow", signal:AbortSignal.timeout(25000) });
    const upstreamHost = new URL(upstream.url).hostname;
    if (!["raw.githubusercontent.com","github.com"].includes(upstreamHost)) {
      res.statusCode = 502;
      res.end("Upstream host was rejected");
      return;
    }
    if (!upstream.ok) {
      res.statusCode = upstream.status;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end("Upstream game file returned " + upstream.status);
      return;
    }

    const ext = source.ext || extension(parts);
    res.statusCode = upstream.status;
    res.setHeader("Content-Type", MIME[ext] || upstream.headers.get("content-type") || "application/octet-stream");
    res.setHeader("Cache-Control", source.provider === "catalog" ? "public, max-age=300, stale-while-revalidate=600" : "public, max-age=3600, stale-while-revalidate=86400");
    const cover = source.provider === "image" ||
      (source.provider === "seraph" && parts[1] === "images" && parts[2] === "thumbnails");
    if (cover && upstream.status === 200 && MIME[ext]?.startsWith("image/")) {
      res.setHeader("Vercel-CDN-Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
    }
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("Accept-Ranges", "bytes");
    if (upstream.headers.has("content-range")) res.setHeader("Content-Range", upstream.headers.get("content-range"));
    if (upstream.headers.has("content-length") && !isPage) res.setHeader("Content-Length", upstream.headers.get("content-length"));
    if (ext === ".html" || ext === ".htm") {
      res.setHeader("Content-Security-Policy", "frame-ancestors 'self' https://" + HOST + " https://" + PLAYER_HOST);
      if (req.method === "HEAD") { res.end(); return; }
      const html = rewriteHtml(await upstream.text(), source.provider);
      // Stream large single-file games instead of buffering the response on Vercel.
      if (html.length > 1024 * 1024) {
        const bytes = Buffer.from(html);
        function* chunks() {
          for (let start = 0; start < bytes.length; start += 65536) {
            yield bytes.subarray(start, start + 65536);
          }
        }
        Readable.from(chunks()).on("error", () => res.destroy()).pipe(res);
      } else res.end(html);
      return;
    }
    if (req.method === "HEAD" || !upstream.body) {
      res.end();
      return;
    }
    Readable.fromWeb(upstream.body).on("error", () => res.destroy()).pipe(res);
  } catch (error) {
    console.error("[Game content]", error && error.message ? error.message : error);
    if (!res.headersSent) {
      res.statusCode = 502;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
    }
    res.end("Could not fetch this public game file");
  }
}