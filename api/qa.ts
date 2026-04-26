const { execute, qaHandler } = require("./_core.js");

export default async function handler(req, res) {
  await execute(qaHandler, req, res);
}
