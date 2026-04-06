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
  if (req.method === "POST" && req.url === "/json-nested") {
    try {
      const payload = await readJson(req);
      const user = payload.user;

      if (
        !user ||
        typeof user !== "object" ||
        typeof user.name !== "string" ||
        !Array.isArray(user.roles)
      ) {
        sendJson(res, 422, { error: "Validation failed" });
        return;
      }

      sendJson(res, 200, {
        name: user.name,
        roleCount: user.roles.length,
        isAdmin: user.roles.includes("admin"),
      });
    } catch {
      sendJson(res, 400, { error: "Invalid JSON" });
    }
    return;
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(port);
