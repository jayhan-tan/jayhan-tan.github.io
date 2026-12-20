# Review instructions

Failure in this repo means a broken or wrongly indexed live site: a failed Pages deploy, broken pages, or pages missing their noindex tag. That is always Important.

- A claim about behaviour needs a file and line as evidence.
- If a bug is part of a pattern, say so, so every case gets fixed.
- When `.github/workflows/deploy.yml` or `astro.config.mjs` changes, check that the deploy still builds and that every page keeps its robots noindex meta.
- Skip lockfiles, generated code, and anything scripts/check.sh already checks.
- Style and naming are a Nit. Report five of those at most.
