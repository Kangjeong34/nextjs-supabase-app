/** @type {import("lint-staged").Config} */
const config = {
  "*.{ts,tsx}": ["eslint --fix --max-warnings=0", "prettier --write"],
  "*.{js,mjs,cjs}": ["eslint --fix --max-warnings=0", "prettier --write"],
  "*.{css,json,md,mdx,yml,yaml}": ["prettier --write"],
};

export default config;
