/** @type {import("prettier").Config} */
const config = {
  semi: true,
  singleQuote: false,
  jsxSingleQuote: false,
  trailingComma: "es5",
  printWidth: 80,
  tabWidth: 2,
  useTabs: false,
  arrowParens: "always",
  bracketSpacing: true,
  endOfLine: "lf",
  plugins: ["prettier-plugin-tailwindcss"],
  overrides: [
    {
      files: ["*.json"],
      options: { trailingComma: "none" },
    },
    {
      files: ["*.md", "*.mdx"],
      options: { proseWrap: "always", printWidth: 100 },
    },
  ],
};

export default config;
