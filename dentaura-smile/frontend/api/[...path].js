export const config = {
  api: { bodyParser: false }
};

export default async function handler(req, res) {
  const API_ORIGIN = process.env.API_ORIGIN || "http://130.210.64.150:8000";
  
  const incomingUrl = new URL(req.url || "/", "http://vercel.local");
  const apiPath = incomingUrl.pathname.replace(/^\/api(?=\/|$)/, "");
  const targetUrl = new URL(`/api${apiPath}`, API_ORIGIN);
  targetUrl.search = incomingUrl.search;

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers: req.headers,
      body: ["GET", "HEAD"].includes(req.method) ? undefined : req,
    });

    res.status(upstream.status);
    upstream.headers.forEach((value, key) => {
      if (key.toLowerCase() !== "content-encoding" && key.toLowerCase() !== "content-length") {
        res.setHeader(key, value);
      }
    });

    const body = Buffer.from(await upstream.arrayBuffer());
    res.end(body);
  } catch (err) {
    res.status(502).json({ error: "API upstream unavailable" });
  }
}