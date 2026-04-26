const Papa = require("papaparse");
const {
  buildDatasetSummary,
  generateGeminiAnswer,
  generateSuggestions,
  normalizeDatasetInput,
} = require("../backend/src/services/qa.js");

const DATASETS = [];

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Cache-Control", "no-store");
}

function sendJson(res, status, payload) {
  res.status(status).json(payload);
}

function ensureMethod(req, res, methods) {
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return false;
  }

  if (!methods.includes(req.method)) {
    sendJson(res, 405, {
      error: "Method Not Allowed",
      allowed: methods,
    });
    return false;
  }

  return true;
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") {
    return req.body;
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }

  const text = Buffer.concat(chunks).toString("utf8").trim();
  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error("Invalid JSON body");
  }
}

function parseCsv(csvText) {
  const parsed = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
    transformHeader: (header) => header.trim(),
  });

  if (parsed.errors.length > 0) {
    const firstError = parsed.errors[0];
    throw new Error(`CSV parse error: ${firstError.message}`);
  }

  return {
    data: parsed.data,
    columns: parsed.meta.fields || [],
  };
}

function getDatasetFromPayload(body) {
  if (body.datasetData && typeof body.datasetData === "object") {
    return body.datasetData;
  }

  if (Array.isArray(body.sample_rows)) {
    return {
      data: body.sample_rows,
      columns: Array.isArray(body.columns) ? body.columns : [],
    };
  }

  if (Array.isArray(body.rows)) {
    return {
      data: body.rows,
      columns: Array.isArray(body.columns) ? body.columns : [],
    };
  }

  if (Array.isArray(body.data)) {
    return {
      data: body.data,
      columns: Array.isArray(body.columns) ? body.columns : [],
    };
  }

  if (typeof body.csv === "string") {
    return parseCsv(body.csv);
  }

  if (typeof body.fileContent === "string") {
    return parseCsv(body.fileContent);
  }

  return {
    data: [],
    columns: [],
  };
}

function buildBasicInsights(dataset) {
  const normalized = normalizeDatasetInput(dataset);
  const summary = buildDatasetSummary(dataset);

  const insights = [
    `Rows: ${summary.rows}`,
    `Columns: ${summary.columns.length}`,
  ];

  if (summary.numericColumns.length > 0) {
    insights.push(`Numeric columns detected: ${summary.numericColumns.join(", ")}`);
  }

  if (summary.categoricalColumns.length > 0) {
    insights.push(`Categorical columns detected: ${summary.categoricalColumns.join(", ")}`);
  }

  return {
    summary,
    insights,
    sampleRows: normalized.rows.slice(0, 5),
  };
}

function createDatasetRecord(dataset) {
  const summary = buildDatasetSummary(dataset);
  const record = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    createdAt: new Date().toISOString(),
    summary,
    datasetData: dataset,
  };

  DATASETS.push(record);
  return record;
}

async function healthHandler(req, res) {
  setCors(res);
  if (!ensureMethod(req, res, ["GET"])) {
    return;
  }

  sendJson(res, 200, {
    status: "healthy",
    timestamp: new Date().toISOString(),
    service: "NIKA AI Backend",
    version: "1.0.0",
    gemini: process.env.GEMINI_API_KEY ? "configured" : "not_configured",
  });
}

async function uploadHandler(req, res) {
  setCors(res);
  if (!ensureMethod(req, res, ["POST"])) {
    return;
  }

  const body = await readBody(req);
  const dataset = getDatasetFromPayload(body);
  const record = createDatasetRecord(dataset);

  sendJson(res, 200, {
    ok: true,
    datasetId: record.id,
    summary: record.summary,
  });
}

async function insightsHandler(req, res) {
  setCors(res);
  if (!ensureMethod(req, res, ["POST"])) {
    return;
  }

  const body = await readBody(req);
  const dataset = getDatasetFromPayload(body);

  sendJson(res, 200, {
    ok: true,
    ...buildBasicInsights(dataset),
  });
}

async function qaHandler(req, res) {
  setCors(res);
  if (!ensureMethod(req, res, ["POST"])) {
    return;
  }

  const body = await readBody(req);
  const query = String(body.query || "").trim();
  const dataset = getDatasetFromPayload(body);

  if (!query) {
    sendJson(res, 400, {
      error: "Missing required field: query",
    });
    return;
  }

  const result = await generateGeminiAnswer({
    query,
    datasetData: dataset,
  });

  sendJson(res, 200, {
    answer: result.answer,
    meta: result.meta,
  });
}

async function datasetsHandler(req, res) {
  setCors(res);

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method === "GET") {
    sendJson(res, 200, {
      datasets: DATASETS.map((record) => ({
        id: record.id,
        createdAt: record.createdAt,
        summary: record.summary,
      })),
    });
    return;
  }

  if (req.method === "POST") {
    const body = await readBody(req);
    const dataset = getDatasetFromPayload(body);
    const record = createDatasetRecord(dataset);

    sendJson(res, 201, {
      id: record.id,
      createdAt: record.createdAt,
      summary: record.summary,
    });
    return;
  }

  sendJson(res, 405, {
    error: "Method Not Allowed",
    allowed: ["GET", "POST"],
  });
}

async function aiInsightsSearchHandler(req, res) {
  setCors(res);
  if (!ensureMethod(req, res, ["POST"])) {
    return;
  }

  const body = await readBody(req);
  const query = String(body.query || "").trim();
  const dataset = getDatasetFromPayload(body);

  if (!query) {
    sendJson(res, 400, {
      error: "Missing required field: query",
    });
    return;
  }

  const result = await generateGeminiAnswer({
    query,
    datasetData: dataset,
  });

  sendJson(res, 200, {
    answer: result.answer,
    matches: [],
    meta: result.meta,
  });
}

async function aiSuggestionsHandler(req, res) {
  setCors(res);
  if (!ensureMethod(req, res, ["POST"])) {
    return;
  }

  const body = await readBody(req);
  const dataset = getDatasetFromPayload(body);
  const response = generateSuggestions({
    ...body,
    datasetData: dataset,
  });

  sendJson(res, 200, {
    ok: true,
    ...response,
  });
}

async function execute(handler, req, res) {
  try {
    await handler(req, res);
  } catch (error) {
    setCors(res);
    sendJson(res, 500, {
      error: error.message || "Internal Server Error",
    });
  }
}

module.exports = {
  aiInsightsSearchHandler,
  aiSuggestionsHandler,
  datasetsHandler,
  execute,
  healthHandler,
  insightsHandler,
  qaHandler,
  uploadHandler,
};
