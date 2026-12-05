const API_ORIGIN = process.env.API_ORIGIN || "http://130.210.64.150:8000";
const REQUEST_HOP_BY_HOP_HEADERS = [
  "connection",
  "host",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
];
const RESPONSE_HOP_BY_HOP_HEADERS = [
  ...REQUEST_HOP_BY_HOP_HEADERS,
  "content-encoding",
  "content-length",
];

export const config = {
  api: {
    bodyParser: false,
  },
};

async function readRequestBody(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

export default async function handler(request, response) {
  const incomingUrl = new URL(request.url || "/", "http://vercel.local");
  const pathValue =
    request.query?.__dentaura_path ??
    incomingUrl.searchParams.get("__dentaura_path") ??
    "";
  const prefixValue =
    request.query?.__dentaura_prefix ??
    incomingUrl.searchParams.get("__dentaura_prefix") ??
    "api";
  const prefix = Array.isArray(prefixValue)
    ? prefixValue.join("/")
    : String(prefixValue);

  if (!["api", "media"].includes(prefix)) {
    response.statusCode = 400;
    response.end("Invalid proxy path");
    return;
  }

  const path = (Array.isArray(pathValue) ? pathValue.join("/") : String(pathValue))
    .split("/")
    .map(encodeURIComponent)
    .join("/");
  const targetUrl = new URL(`/${prefix}/${path}`, API_ORIGIN);
  incomingUrl.searchParams.delete("__dentaura_path");
  incomingUrl.searchParams.delete("__dentaura_prefix");
  targetUrl.search = incomingUrl.searchParams.toString();

  const headers = new Headers(request.headers);
  for (const header of REQUEST_HOP_BY_HOP_HEADERS) {
    headers.delete(header);
  }
  headers.delete("content-length");

  try {
    const upstreamResponse = await fetch(targetUrl, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method)
        ? undefined
        : await readRequestBody(request),
    });

    response.statusCode = upstreamResponse.status;
    upstreamResponse.headers.forEach((value, name) => {
      if (!RESPONSE_HOP_BY_HOP_HEADERS.includes(name.toLowerCase())) {
        response.setHeader(name, value);
      }
    });

    const cookies = upstreamResponse.headers.getSetCookie?.();
    if (cookies?.length) {
      response.setHeader("set-cookie", cookies);
    }

    response.end(Buffer.from(await upstreamResponse.arrayBuffer()));
  } catch (error) {
    console.error("API proxy request failed", error);
    response.statusCode = 502;
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify({ error: "API upstream unavailable" }));
  }
}
