# Git, commits, and push rules

- Do not commit or create branches unless the user requests it.
- Push only when explicitly requested, and only to a confirmed test branch and
  remote. Ask for the target if either is unclear.
- Never push directly to production, force-push, rewrite history, or include
  unrelated work in a push.
- Preserve unrelated and pre-existing user changes. Do not revert work that
  was not made for the current task.
- Use non-interactive Git commands.
- Never amend commits unless explicitly requested.
- When creating a commit, include this trailer unless the user explicitly
  asks not to:

  `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>`

## Advanced delivery property

- Once an end-to-end delivery task is authorized, execute implementation,
  focused validation, migration-safety review, full QA, commit, and push
  without redundant approval prompts or scope debates.
- Never touch live production databases, delete Neon branches, commit `.env`
  or secret files, push directly to production, or force-push.
- Keep `/marketplace` and `/marketplace/factories/[id]` isolated from ERP
  sidebars, workspace shells, and internal role/CTO controls. Use the compact
  `atelier-gold` palette and route factory selection to the full-page profile.
- Project only public-safe fields on unauthenticated public routes and preserve
  tenant isolation elsewhere.
- Audit migration ordering, dependencies, backfills, `NOT NULL` guards, cascade
  behavior, and destructive SQL before migration changes. Never validate or
  replay against production or an unverified database.
- Run `npx prisma validate` and full `npm run qa` before delivery; use
  `NODE_OPTIONS="--max-old-space-size=3072"` if memory pressure requires it.
- If disposable migration replay is unavailable, fix SQL ordering and safety
  guards, run validation and QA, and report the replay limitation.
- Stage intended changes with `git add -A` while excluding secrets, commit
  clearly, and push only to the confirmed test-branch remote.
