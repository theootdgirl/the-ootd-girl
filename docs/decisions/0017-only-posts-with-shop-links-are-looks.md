# ADR 0017 — Only posts with shop links are looks

Status: accepted, 2026-12-13. Amends ADR 0015.

## Context

ADR 0015 made every synced Instagram post a look. The welcome post has no shop
links, so it showed as a look (OOTD-0009) with an empty "Shop the look". The
owner asked to drop posts without shop links from Looks, and to use the welcome
post on the homepage to tell visitors what the page is about.

## Decision

- A synced post becomes a look only if its caption lists at least one shop link
  (`hasShopLinks` in `src/lib/catalog.ts`). Numbering skips link-less posts, so
  looks stay OOTD-0009, 0010, … without gaps.
- The first synced post without shop links is shown on the homepage as an
  "About this page" note (`introPost()`), with its photo linking to Instagram.
- The build audit only expects posts with shop links to be in Looks.

## Consequences

The two synced looks were renumbered: the former OOTD-0010 is now OOTD-0009 and
the former OOTD-0011 is now OOTD-0010. Their page URLs changed with the number.
