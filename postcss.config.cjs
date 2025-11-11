// PostCSS config for Tailwind v4. Use CJS so tooling picks it up even with "type": "module".
module.exports = {
  plugins: {
    // Tailwind's PostCSS plugin (moved to @tailwindcss/postcss for v4+)
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
};
