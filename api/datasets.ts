const { execute, datasetsHandler } = require("./_core.js");

export default async function handler(req, res) {
  await execute(datasetsHandler, req, res);
}
