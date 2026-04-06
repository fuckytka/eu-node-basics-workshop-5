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

function calculate(a, b, operation) {
  switch (operation) {
    case "add":
      return a + b;
    case "subtract":
      return a - b;
    case "multiply":
      return a * b;
    case "divide":
      if (b === 0) {
        return null;
      }
      return a / b;
    default:
      return undefined;
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/json-calc") {
    try {
      const payload = await readJson(req);
      const { a, b, operation } = payload;

      if (
        typeof a !== "number" ||
        Number.isNaN(a) ||
        typeof b !== "number" ||
        Number.isNaN(b) ||
        typeof operation !== "string"
      ) {
        sendJson(res, 422, { error: "Validation failed" });
        return;
      }

      const result = calculate(a, b, operation);

      if (result === undefined) {
        sendJson(res, 400, { error: "Invalid operation" });
        return;
      }

      if (result === null) {
        sendJson(res, 400, { error: "Division by zero" });
        return;
      }

      sendJson(res, 200, { result });
    } catch {
      sendJson(res, 400, { error: "Invalid JSON" });
    }
    return;
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(port);
