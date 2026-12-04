'use strict';
// Vercel serverless entry: every /api/* request goes through the same handler as the local server.
const { handler } = require('../server/server.js');
module.exports = (req, res) => handler(req, res);
