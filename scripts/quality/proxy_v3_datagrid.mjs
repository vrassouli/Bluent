import http from "node:http";
import { once } from "node:events";

const upstreamPort = Number(process.argv[2]);
const listenPort = Number(process.argv[3]);
const basePath = "/Bluent";

if (!Number.isInteger(upstreamPort) || !Number.isInteger(listenPort)) {
  throw new Error("Usage: node proxy_v3_datagrid.mjs <upstream-port> <listen-port>");
}

const server = http.createServer((request, response) => {
  const requestUrl = new URL(request.url ?? "/", "http://127.0.0.1");
  if (requestUrl.pathname === basePath) {
    response.writeHead(308, { Location: basePath + "/" + requestUrl.search });
    response.end();
    return;
  }

  if (!requestUrl.pathname.startsWith(basePath + "/")) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  const upstreamPath = requestUrl.pathname.slice(basePath.length) + requestUrl.search;
  const upstream = http.request({
    hostname: "127.0.0.1",
    port: upstreamPort,
    method: request.method,
    path: upstreamPath,
    headers: { ...request.headers, host: "127.0.0.1:" + upstreamPort }
  }, upstreamResponse => {
    response.writeHead(upstreamResponse.statusCode ?? 502, upstreamResponse.headers);
    upstreamResponse.pipe(response);
  });
  upstream.on("error", error => {
    if (!response.headersSent) response.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Local DataGrid QA proxy error: " + error.message);
  });
  request.pipe(upstream);
});

server.listen(listenPort, "127.0.0.1");
await once(server, "listening");
console.log(JSON.stringify({ status: "ready", upstreamPort, listenPort, basePath: basePath + "/" }));
