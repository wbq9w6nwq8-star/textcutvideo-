export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const target = url.searchParams.get("url");

  if (!target) {
    return new Response("Missing url parameter", { status: 400 });
  }

  // 悪用防止の許可ドメインリスト
  const allowedHosts = [
    "www.gutenberg.org",
    "gutenberg.org",
    "www.aozora.gr.jp",
    "aozora.gr.jp",
    "archive.org"
  ];

  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    return new Response("Invalid URL", { status: 400 });
  }

  if (!allowedHosts.some(h => parsed.hostname === h || parsed.hostname.endsWith("." + h))) {
    return new Response("Host not allowed", { status: 403 });
  }

  try {
    const res = await fetch(target, {
      headers: { "User-Agent": "TextCutVideo-ArchiveFetcher/1.0" }
    });
    const body = await res.arrayBuffer();
    const contentType = res.headers.get("content-type") || "text/plain; charset=utf-8";

    return new Response(body, {
      status: res.status,
      headers: {
        "Content-Type": contentType,
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=86400" // 24時間エッジキャッシュ（2回目以降0.01秒）
      }
    });
  } catch (err) {
    return new Response(`Fetch error: ${err.message}`, { status: 502 });
  }
}