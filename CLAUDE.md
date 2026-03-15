# CLAUDE.md — AI Assistant Guide for JTH

This file provides context for AI assistants (Claude Code and similar tools) working in this repository.

## Repository Overview

**Name:** JTH
**Owner:** jadenhumph-beep
**Status:** Early-stage / greenfield project
**Current state:** Minimal — only a `README.md` exists. No source code, build system, or dependencies have been added yet.

The repository was initialized with a single commit (`40dd96a`) on 2026-02-18.

---

## Repository Structure (current)

```
JTH/
├── README.md      # Project title placeholder
└── CLAUDE.md      # This file
```

As the project grows, update this section to reflect the actual directory layout.

---

## Git Workflow

### Branches

| Branch | Purpose |
|--------|---------|
| `master` | Stable/main branch |
| `claude/<session-id>` | AI-generated feature branches |

### Branch Naming for AI Sessions

AI-generated branches **must** follow the pattern:

```
claude/<description>-<session-id>
```

Example: `claude/claude-md-mls6mgmbk88ym861-HJfry`

### Commit Conventions

- Write clear, descriptive commit messages in imperative mood
- Example: `Add user authentication module`, not `added auth`
- Reference issue numbers where applicable: `Fix login redirect (#42)`

### Push Protocol

Always push with the upstream flag:

```bash
git push -u origin <branch-name>
```

On network failure, retry up to 4 times with exponential backoff:
- Wait 2s, then 4s, then 8s, then 16s between retries

### Pull Request Flow

1. Develop on a feature branch (never directly on `master`)
2. Keep commits focused and atomic
3. Open a PR against `master` when work is complete
4. Squash or rebase as appropriate before merging

---

## Development Guidelines for AI Assistants

### Before Making Changes

- Always read files before editing them
- Understand existing patterns before introducing new ones
- Prefer editing existing files over creating new ones
- Only create files that are strictly necessary

### Code Quality Principles

- Avoid over-engineering: implement only what is explicitly requested
- Do not add features, refactors, or "improvements" beyond the task scope
- Do not add docstrings, comments, or type annotations to code you didn't change
- Do not add error handling for scenarios that cannot realistically occur
- Delete unused code entirely — do not comment it out or leave it with a note

### Security

- Never introduce command injection, SQL injection, XSS, or other OWASP Top 10 vulnerabilities
- Validate input only at system boundaries (user input, external APIs)
- Do not commit secrets, credentials, or `.env` files

### File Operations

- Use dedicated tools for file operations (read, edit, write) rather than shell commands
- Reserve `bash`/shell for actual system-level operations

---

## Setting Up the Project (future)

Once a tech stack is chosen, add setup instructions here. Typical structure:

```bash
# Clone
git clone <repo-url>
cd JTH

# Install dependencies (update when stack is decided)
# npm install / pip install -r requirements.txt / etc.

# Run tests
# npm test / pytest / etc.

# Start development server
# npm run dev / python app.py / etc.
```

---

## Testing

No test framework has been configured yet. When one is added, document:

- How to run the full test suite
- How to run a single test file
- Coverage requirements (if any)
- Where test files live relative to source files

---

## Environment Variables

No environment variables are required at this time. When added, document each variable here (name, purpose, example value — never the actual secret value).

---

## Key Contacts

- **Repository owner:** jadenhumph-beep (jaden.humph@gmail.com)

---

## Updating This File

Keep CLAUDE.md current as the project evolves:

- Add the tech stack and architecture when decided
- Update the directory tree when significant structure is added
- Document any non-obvious conventions or constraints introduced
- Record decisions about libraries, patterns, or tooling choices
