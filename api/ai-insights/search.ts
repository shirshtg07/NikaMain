const { execute, aiInsightsSearchHandler } = require("../_core.js");

export default async function handler(req, res) {
  await execute(aiInsightsSearchHandler, req, res);
}
