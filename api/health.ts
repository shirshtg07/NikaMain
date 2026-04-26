const { execute, healthHandler } = require("./_core.js");

export default async function handler(req, res) {
  await execute(healthHandler, req, res);
}
