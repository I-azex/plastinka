import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const root = path.resolve("dist");
http
  .createServer((req, res) => {
    let p;
    try {
      p = decodeURIComponent(req.url.split("?")[0]);
    } catch {
      return res.writeHead(400).end();
    }
    const file = path.resolve(root, "." + (p === "/" ? "/index.html" : p));
    if (
      !file.startsWith(root + path.sep) ||
      !fs.statSync(file, { throwIfNoEntry: false })?.isFile()
    )
      return res.writeHead(404).end();
    const size = fs.statSync(file).size,
      r = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    const start = r ? +r[1] : 0,
      end = Math.min(size - 1, +r?.[2] || size - 1);
    if (start > end) return res.writeHead(416).end();
    res.setHeader(
      "Content-Type",
      {
        html: "text/html; charset=utf-8",
        js: "application/javascript",
        css: "text/css",
        json: "application/json",
        mp3: "audio/mpeg",
        woff2: "font/woff2",
        webp: "image/webp",
        svg: "image/svg+xml",
      }[file.split(".").pop()] || "application/octet-stream",
    );
    res.setHeader("Accept-Ranges", "bytes");
    if (r)
      res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + size);
    res.writeHead(r ? 206 : 200, { "Content-Length": end - start + 1 });
    fs.createReadStream(file, { start, end }).pipe(res);
  })
  .listen(4175, "127.0.0.1");
