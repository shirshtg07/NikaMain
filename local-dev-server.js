const http = require("node:http");
const {
  aiInsightsSearchHandler,
  aiSuggestionsHandler,
  datasetsHandler,
  execute,
  healthHandler,
  insightsHandler,
  qaHandler,
  uploadHandler,
} = require("./api/_core.js");

const ROUTES = {
  "GET /health": healthHandler,
  "GET /api/health": healthHandler,
  "POST /api/upload": uploadHandler,
  "POST /api/insights": insightsHandler,
  "POST /api/qa": qaHandler,
  "GET /api/datasets": datasetsHandler,
  "POST /api/datasets": datasetsHandler,
  "POST /api/ai-insights-search": aiInsightsSearchHandler,
  "POST /api/ai-insights/search": aiInsightsSearchHandler,
  "POST /api/ai-suggestions": aiSuggestionsHandler,
};

function addResponseHelpers(res) {
  res.status = function status(code) {
    res.statusCode = code;
    return res;
  };

  res.json = function json(payload) {
    if (!res.headersSent) {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
    }

    res.end(JSON.stringify(payload));
    return res;
  };

  return res;
}

function createRequestListener() {
  return async (req, res) => {
    addResponseHelpers(res);

    const path = new URL(req.url, "http://localhost").pathname;
    const routeKey = `${req.method} ${path}`;
    const handler = ROUTES[routeKey];

    if (!handler) {
      res.status(404).json({
        error: "Not Found",
        route: routeKey,
      });
      return;
    }

    await execute(handler, req, res);
  };
}

function startServerOnPort(port) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(createRequestListener());

    server.on("error", (error) => {
      if (error && error.code === "EADDRINUSE") {
        resolve({ server: null, port, alreadyRunning: true });
        return;
      }

      reject(error);
    });

    server.listen(port, "127.0.0.1", () => {
      resolve({ server, port, alreadyRunning: false });
    });
  });
}

async function startLocalApiServer(options = {}) {
  const ports = Array.isArray(options.ports) && options.ports.length > 0 ? options.ports : [5000, 5001];
  const started = await Promise.all(ports.map((port) => startServerOnPort(port)));

  return {
    ports,
    started,
    async stop() {
      await Promise.all(
        started
          .filter((entry) => entry.server)
          .map(
            (entry) =>
              new Promise((resolve) => {
                entry.server.close(() => resolve());
              }),
          ),
      );
    },
  };
}

module.exports = {
  startLocalApiServer,
};

if (require.main === module) {
  startLocalApiServer()
    .then((info) => {
      info.started.forEach((entry) => {
        if (entry.alreadyRunning) {
          console.log(`[local-dev-server] Port ${entry.port} already in use; using existing server.`);
        } else {
          console.log(`[local-dev-server] Listening on http://127.0.0.1:${entry.port}`);
        }
      });
    })
    .catch((error) => {
      console.error("[local-dev-server] Failed to start:", error);
      process.exitCode = 1;
    });
}
