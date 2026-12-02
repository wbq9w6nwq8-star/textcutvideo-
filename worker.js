export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // /api/proxy へのリクエスト処理
    if (url.pathname === "/api/proxy") {
      const target = url.searchParams.get("url");
      if (!target) return new Response("Missing url", { status: 400 });

      const allowedHosts = ["www.gutenberg.org", "gutenberg.org", "www.aozora.gr.jp", "aozora.gr.jp", "archive.org"];
      let parsed;
      try { parsed = new URL(target); } catch { return new Response("Invalid URL", { status: 400 }); }
      if (!allowedHosts.some(h => parsed.hostname === h || parsed.hostname.endsWith("." + h))) {
        return new Response("Host not allowed", { status: 403 });
      }

      try {
        const res = await fetch(target, { headers: { "User-Agent": "TextCutVideo/1.0" } });
        const body = await res.arrayBuffer();
        return new Response(body, {
          status: res.status,
          headers: {
            "Content-Type": res.headers.get("content-type") || "text/plain; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "public, max-age=86400"
          }
        });
      } catch (err) {
        return new Response(`Fetch error: ${err.message}`, { status: 502 });
      }
    }

    // それ以外は index.html などの静的ファイルを配信
    return env.ASSETS.fetch(request);
  }
};