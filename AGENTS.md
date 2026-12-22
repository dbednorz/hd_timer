# Notes for AI agents

## Indentation

Indent CSS with tabs (one tab per level), never spaces. This applies to `.css` files and to whole `.svelte` files: script, markup and `<style>`. Inside `<style>`, the rules themselves start one tab in.

`.prettierrc` is set up for this, so `npx prettier --write <file>` produces the right indentation. Other file types keep 2 spaces.
