const { execute, uploadHandler } = require("./_core.js");

export default async function handler(req, res) {
  await execute(uploadHandler, req, res);
}
