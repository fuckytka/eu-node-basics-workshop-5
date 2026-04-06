const http = require("http");

const port = Number(process.argv[2]) || 3000;

function send(res, statusCode, body, contentType) {
  res.writeHead(statusCode, { "Content-Type": contentType });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      if (!body) {
        reject(new Error("Missing body"));
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });

    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/json-echo") {
    try {
      const payload = await readJson(req);
      send(res, 200, JSON.stringify(payload), "application/json; charset=utf-8");
    } catch (error) {
      const statusCode = error.message === "Invalid JSON" ? 400 : 400;
      send(res, statusCode, error.message, "text/plain; charset=utf-8");
    }
    return;
  }

  send(res, 404, "Not found", "text/plain; charset=utf-8");
});

server.listen(port);
