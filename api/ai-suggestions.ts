const { execute, aiSuggestionsHandler } = require("./_core.js");

export default async function handler(req, res) {
  await execute(aiSuggestionsHandler, req, res);
}
