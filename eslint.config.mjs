// ESLint flat config for Expo React Native (TypeScript)
// Keep it minimal and non-intrusive
import js from "@eslint/js";
import globals from "globals";
import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import reactPlugin from "eslint-plugin-react";
import hooksPlugin from "eslint-plugin-react-hooks";
import rnPlugin from "eslint-plugin-react-native";

export default [
  {
    files: ["**/*.{js,jsx,ts,tsx}", "!node_modules/**"],
    ignores: [
      "dist/**",
      "build/**",
      "app/.cxx/**",
      "app/build/**",
      "android/**",
      "ios/**",
    ],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: { jsx: true },
        project: false,
      },
      globals: {
        ...globals.browser,
        ...globals.es2021,
        __DEV__: true,
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
      react: reactPlugin,
      "react-hooks": hooksPlugin,
      "react-native": rnPlugin,
    },
    settings: {
      react: { version: "detect" },
    },
    rules: {
      ...js.configs.recommended.rules,
      ...reactPlugin.configs.recommended.rules,
      ...hooksPlugin.configs.recommended.rules,
      // TypeScript: keep light
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      // RN/React ergonomics
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "react-native/no-inline-styles": "off",
      // Prefer warnings over errors for initial adoption
      "no-unused-vars": "off",
      "no-undef": "off",
      "no-empty": "off",
    },
  },
];
