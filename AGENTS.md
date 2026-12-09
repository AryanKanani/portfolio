# Portfolio development workflow

Follow these instructions for work in this repository unless the owner explicitly directs otherwise. Keep the repository private until the owner requests a visibility change.

## Branches and milestones

- Start each task with `git status --short --branch`. Inspect upstream tracking and the fetch and push URLs for `origin`. Confirm both point to GitHub repository `AryanKanani/portfolio` before exchanging changes.
- Fetch the upstream branch and check for divergence. Fast-forward a clean, behind branch when safe. Preserve unrelated work in the working tree and index. Stop and report conflicts or divergence that need the owner's input.
- Keep `main` stable. Small validated changes can go directly to `main`. Use feature branches for major, experimental or potentially breaking work. Validate before merging and respect branch protection.
- Automatically commit and push each meaningful, completed milestone. Routine commits and pushes are authorized within the environment's permissions. Leave incomplete or broken work uncommitted.

## Review, commit and push

1. Run checks relevant to the change. For website code, use the project's lint, type-check, test and production build commands as they become available.
2. Review the diff and changed files. Inspect new files and stage only the changes belonging to the milestone. If unrelated changes are already staged, preserve them and ensure they are excluded from the commit.
3. Review the exact contents selected for the commit, check whitespace, and inspect for credentials, keys, tokens, environment secrets and unintended personal information. Keep local secrets out of Git. If environment variables become necessary, document their names and safe placeholder values in `.env.example`.
4. Check the effective Git author and committer before every commit. Use the owner's configured identity. Preserve the configured name and email. If email privacy is enabled, prefer the owner's verified GitHub noreply address and confirm any needed identity change with the owner. Scope approved project configuration changes to this repository.
5. Use descriptive Conventional Commits, such as `docs: document local development` or `fix: resolve mobile navigation overflow`.
6. Before pushing, verify the destination account and branch again. Review the outgoing commits and their changes for secrets or unintended personal information. Push to the configured upstream, setting tracking on the first push of a new branch. Verify the remote branch hash matches local HEAD and check the final working tree status.
7. Report authentication, permission, network, branch protection or conflict failures. Respect sandbox approvals. Never bypass protections, force-push, use destructive resets or automatically resolve conflicts in ways that could overwrite work. Obtain explicit permission before rewriting history.

## Attribution

Preserve legitimate human attribution and existing commit metadata. Never impersonate another contributor. Do not add ChatGPT, Codex or OpenAI author credits, AI co-author trailers, promotional acknowledgements or generated-by footers. Leave automatically recorded attribution intact and respect required disclosure policies.

## Continuous integration

When the website stack is initialized, configure GitHub Actions for pushes and pull requests. Use the committed lockfile for reproducible installation and dependency caching. Run linting, TypeScript checks, automated tests and a production build. Keep validation jobs read-only and avoid automated commits.

## Website copy

Avoid em dashes in all website content, including UI copy, metadata, downloads and accessibility labels. Rewrite the sentence or use a comma, period or parentheses.
