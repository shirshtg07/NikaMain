const { execute, insightsHandler } = require("./_core.js");

export default async function handler(req, res) {
  await execute(insightsHandler, req, res);
}
