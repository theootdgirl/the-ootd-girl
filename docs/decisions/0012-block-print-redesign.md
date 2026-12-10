# 0012: Block-print redesign

Date: 2026-12-11. Status: accepted.

## Context

The owner asked for a complete redesign using the impeccable and ui-ux-pro-max skills, with a way to go back. The previous look (cream paper, Fraunces, berry accent) is kept at tag `design-v1-2026-12-11` and branch `design-v1`.

## Decision

Replace the visual world with a hand block-print one (see DESIGN.md): gulabi cloth ground with a buti repeat, mulmul swatches with pinked edges, ink stamps for look codes and states, kora swing tags for prices, bel borders between sections. Eczar and Mukta replace Fraunces and Archivo. The home page now opens on the newest post, already shoppable.

The direction came from the impeccable concept roll (seed:2cd8596e98132d68). The owner was away, so the decision page was skipped and the assigned direction was built; product facts, data, links and behaviour are unchanged.

## Reverting

`git reset --hard design-v1-2026-12-11` on main and force-push, or `git revert` the redesign merge, then push. Pages redeploys on push.

## Amendment, 2026-12-11

The owner did not like the patterned pink background, so the ground is now plain and lighter (#fbf3f1) and the buti repeat is gone. The homepage became an "outfit diary": a welcome line with the badge, today's look with every piece and its price beside the photo, then earlier looks with date stamps, occasions, four pieces, budgets and the Instagram band.

Two new posts were added (OOTD-0005, OOTD-0006), bringing in Nykaa Fashion and Littlebox as retailers (exact-host allowlists, images hot-linked from adn-static1.nykaa.com and cdn.shopify.com). The nightly price check now also reads Littlebox's public product JSON. Nykaa Fashion returns 403 to scripts, so its price is read by hand and expires after three days. A piece worn in several looks is listed once in the shop. The AJIO trousers in OOTD-0006 are left out: the caption has an app-only short link that opens AJIO's home page, not the product.
