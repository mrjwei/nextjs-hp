# Repository guidance

- Read the relevant sections of `README.md` and `docs/` before changing site code or publishing content.
- Post content is sourced from the Obsidian vault at `~/projects/Notes`. Do not edit an MDX post directly when it has a vault note; use the publishing skills in `.agents/skills/` so the vault and site stay in sync.
- Create a branch for each block of work. Never commit or push directly to `main`; push the branch and open a pull request against `main`. The repository allows squash merges only.
- When completing a pull request workflow, use `gh pr create --base main` and merge with `gh pr merge --squash --delete-branch` after the required checks pass.
