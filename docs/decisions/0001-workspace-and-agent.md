# ADR 0001 — Workspace path, coding agent and milestone scope

**Date:** 2026-12-07 · **Status:** accepted (owner direction), repo creation pending owner OK

## Context

The blueprint targets `D:\TheOOTDGirl` and the Codex agent. The owner switched to Claude Code and asked to use their D drive and GitHub account.

## Decision

- Project root is `D:\OOTD`.
- Coding agent is Claude Code; `CLAUDE.md` points to `AGENTS.md`, which stays the agent-neutral rule file.
- Codex skill installs in blueprint section 3 are out of scope.
- Remote repo: `theootdgirl/the-ootd-girl`, private, created only after owner approval and a secret scan.

## Stack (from blueprint section 2, versions to be pinned at install)

Astro 6 + TypeScript strict + React islands + Tailwind CSS + `@astrojs/cloudflare` adapter (Workers). Supabase in Phase 3. Vitest + Playwright + axe for tests. Plain CSS motion in Milestone 1; GSAP deferred until a page needs it.

## Milestone 1 (blueprint phases 0–2, local only)

Docs and rules; design system; home, look pages with hotspots and product list, collections, search, local saved list; disclosure/privacy/terms pages; tests and screenshots at 360/390/768/1440. Fictional labelled fixtures only, no real links, no deployment.

## Blockers

- Node.js not installed on the machine (checked 2026-12-07). Install `OpenJS.NodeJS.LTS` via winget after owner OK.
- Docker not installed; only needed for local Supabase in Phase 3.
