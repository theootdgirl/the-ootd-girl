# 0015: WhatsApp message after each scheduled sync

Date: 2026-12-12. Status: proposed (waiting for the owner's CallMeBot key).

## Context

The owner wants a WhatsApp update after each 08:00 and 20:00 IST sync saying whether it worked. The fetch step never fails the build (a token problem only logs a warning), so a green run alone does not prove the Instagram pull worked.

## Decision

- The fetch step records its last "Instagram feed: ..." log line and how many posts are less than 12 hours old as job outputs.
- A `notify` job runs after `build` and `deploy` on scheduled runs only, even if they fail, and sends one message through CallMeBot's free WhatsApp API: worked, site updated but Instagram pull had a problem, or failed with a link to the run.
- The owner's number and CallMeBot key are the Actions secrets `WHATSAPP_PHONE` and `WHATSAPP_APIKEY`. Without them the job skips quietly.

## Consequences

CallMeBot is a free third-party service for personal alerts: it sees the message text (no secrets are in it). If it stops working, the site still deploys; swap it for the WhatsApp Cloud API on the existing Meta app.
