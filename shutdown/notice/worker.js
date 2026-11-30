// Cloudflare Worker that serves the GetBlitz shutdown notice on
// getblitz.io, www.getblitz.io, app.getblitz.io and docs.getblitz.io.
// Replaces the Coolify nginx notice apps (nginx.conf) and the GitHub Pages
// docs notice. Same behaviour as nginx.conf:
//
// - Every page path returns the notice with HTTP 410 Gone, so search engines
//   drop it.
// - API / widget / WebSocket / webhook paths return a JSON
//   "service_discontinued" error with HTTP 410, so integrations fail with a
//   clear message.
// - No cookies, noindex, no-store.
//
// index.html is bundled as a text module (wrangler's default rule for *.html).
import notice from "./index.html";

const API_BODY = JSON.stringify({
  error: "service_discontinued",
  message:
    "The hosted GetBlitz service was discontinued on 19 November 2026. Self-host: https://github.com/jayokunle/getblitz",
});
const SOCKET_BODY = JSON.stringify({ error: "service_discontinued" });

const COMMON_HEADERS = {
  "X-Robots-Tag": "noindex",
  "Cache-Control": "no-store",
};

export default {
  fetch(request) {
    const { pathname } = new URL(request.url);

    if (pathname.startsWith("/api/")) {
      return json(API_BODY);
    }
    if (pathname.startsWith("/socket.io/")) {
      return json(SOCKET_BODY);
    }

    return new Response(request.method === "HEAD" ? null : notice, {
      status: 410,
      headers: {
        ...COMMON_HEADERS,
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  },
};

function json(body) {
  return new Response(body, {
    status: 410,
    headers: {
      ...COMMON_HEADERS,
      "Content-Type": "application/json",
    },
  });
}
