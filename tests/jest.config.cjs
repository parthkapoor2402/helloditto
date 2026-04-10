const path = require("path");

const rootDir = path.join(__dirname, "..");
const setup = ["<rootDir>/tests/setupTests.js"];

/** @type {import('jest').Config} */
module.exports = {
  rootDir,
  transform: {},
  projects: [
    {
      rootDir,
      displayName: "unit",
      testMatch: [
        "<rootDir>/tests/unit/**/*.test.js",
        "<rootDir>/tests/*.test.js",
      ],
      testEnvironment: "node",
      setupFilesAfterEnv: setup,
    },
    {
      rootDir,
      displayName: "integration",
      testMatch: ["<rootDir>/tests/integration/**/*.test.js"],
      testEnvironment: "jsdom",
      setupFilesAfterEnv: setup,
    },
  ],
};
