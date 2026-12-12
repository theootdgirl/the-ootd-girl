# 0015: WhatsApp message after each scheduled sync

Date: 2026-12-12. Status: accepted (waiting for the owner's WhatsApp setup on the Meta app).

## Context

The owner wants a WhatsApp update after each 08:00 and 20:00 IST sync saying whether it worked. The fetch step never fails the build (a token problem only logs a warning), so a green run alone does not prove the Instagram pull worked. The owner chose Meta's official WhatsApp Business Cloud API over a free third-party relay.

## Decision

- The fetch step records its last "Instagram feed: ..." log line and how many posts are less than 12 hours old as job outputs.
- A `notify` job runs after `build` and `deploy` on scheduled and manual runs, even if they fail, and sends the approved utility template `ootd_sync_status` (English, three body variables: time, status, details) from the "OOTD Site" Meta app's WhatsApp number.
- Configuration: secrets `WHATSAPP_TOKEN` (system-user token with `whatsapp_business_messaging`) and `WHATSAPP_TO` (owner's number, digits with country code), variable `WHATSAPP_PHONE_NUMBER_ID`; optional variable `WHATSAPP_TEMPLATE` overrides the template name. Without them the job skips quietly. A send failure is a warning, never a failed deploy.

## Consequences

Business-initiated messages need an approved template; changing the wording means a new template approval. Meta's test number can only message up to five verified numbers, which is enough for owner alerts. Utility templates are billed per message by Meta in India (small per-message fee).
