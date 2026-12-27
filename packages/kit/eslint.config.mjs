import { defineConfig } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // A library has no routes for this rule to check; left on, it warns that there is no pages directory.
  { rules: { "@next/next/no-html-link-for-pages": "off" } },
]);
