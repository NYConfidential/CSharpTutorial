import js from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";
import react from "eslint-plugin-react";
import hooks from "eslint-plugin-react-hooks";
import refresh from "eslint-plugin-react-refresh";
import sort from "eslint-plugin-simple-import-sort";
import unused from "eslint-plugin-unused-imports";
import prettier from "eslint-config-prettier";

export default tseslint.config(
    {
        ignores: [
            "dist/**",
            "coverage/**",
            "node_modules/**",
            "android/**",
            "src/core/baseline/**",
        ],
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
        files: ["**/*.{ts,tsx}"],
        languageOptions: { globals: { ...globals.browser, ...globals.node, ...globals.jest } },
        plugins: {
            react,
            "react-hooks": hooks,
            "react-refresh": refresh,
            "simple-import-sort": sort,
            "unused-imports": unused,
            "@stylistic": stylistic,
        },
        settings: { react: { version: "detect" } },
        rules: {
            ...hooks.configs.recommended.rules,
            "react/jsx-key": "error",
            "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
            "@typescript-eslint/no-unused-vars": "off",
            "unused-imports/no-unused-imports": "error",
            "unused-imports/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
            "simple-import-sort/imports": "warn",
            "simple-import-sort/exports": "warn",
            "@stylistic/no-multiple-empty-lines": [
                "error",
                {
                    max: 0,
                    maxBOF: 0,
                    maxEOF: 0,
                },
            ],
        },
    },
    {
        files: ["**/*.{js,cjs,mjs}"],
        languageOptions: { globals: globals.node },
        rules: { "@typescript-eslint/no-require-imports": "off" },
    },
    // Disable rules conflicting with Prettier
    prettier,
    {
        files: ["**/*.{js,mjs,cjs,ts,tsx}"],

        plugins: {
            "@stylistic": stylistic,
        },
        rules: {
            "@stylistic/no-multiple-empty-lines": [
                "error",
                {
                    max: 1,
                    maxBOF: 0,
                    maxEOF: 0,
                },
            ],
        },
    },
);
