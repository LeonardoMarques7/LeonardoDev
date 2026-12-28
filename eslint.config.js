import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default defineConfig([
  // vendor/ é o motor do site do Meteora, copiado sem alterar o comportamento
  globalIgnores(["build", ".react-router", "playwright-report", "test-results", "src/demos/meteora/vendor/**/*.js"]),
  js.configs.recommended,
  tseslint.configs.strict,
  reactHooks.configs.flat.recommended,
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
]);
