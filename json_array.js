const http = require("http");

const port = Number(process.argv[2]) || 3000;

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(payload));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        resolve(JSON.parse(body || "{}"));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });

    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/json-array") {
    try {
      const payload = await readJson(req);
      const { numbers } = payload;

      if (!Array.isArray(numbers) || numbers.some((value) => typeof value !== "number" || Number.isNaN(value))) {
        sendJson(res, 422, { error: "Validation failed" });
        return;
      }

      const sum = numbers.reduce((total, value) => total + value, 0);
      const count = numbers.length;
      const average = count === 0 ? 0 : sum / count;

      sendJson(res, 200, { count, sum, average });
    } catch {
      sendJson(res, 400, { error: "Invalid JSON" });
    }
    return;
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(port);
