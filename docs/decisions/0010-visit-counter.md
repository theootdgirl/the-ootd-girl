# ADR 0010 — Public visit counter

**Date:** 2026-12-10 · **Status:** accepted (owner: "add a visit counter to the site", "anyone can see it")

## Decision

A hits.sh badge image in the footer shows total visits. It needs no account, cookies or script; each load of the image counts one view (page views, not unique people). It renders only in production builds, so development and tests add nothing. CSP `img-src` allows `https://hits.sh`; the privacy page says hits.sh receives the visitor's IP and browser details when the image loads.

## Consequences

- The count can't be reset or edited and has no dashboard. If the owner later wants private, detailed stats, use a privacy-friendly analytics service with an account (for example GoatCounter) instead.
