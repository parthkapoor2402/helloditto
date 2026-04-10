/**
 * ESM re-export of `mockData.cjs` (canonical CommonJS payload).
 * With `"type": "module"`, `module.exports` must live in `.cjs`.
 */
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { DASHBOARD_DATA } = require("./mockData.cjs");

export { DASHBOARD_DATA };
