# Instagram feed setup (owner steps)

**Not in use since 2026-12-24 (ADR 0018).** The owner's new account, @theootdgirl_, gives no access to automation. The site publishes the posts saved in `snapshot/instagram/`. The steps below describe the previous account and are kept for reference only.

**Status (2026-12-11): connected through the Meta app "OOTD Site" (Option B, ADR 0014).** To renew the token, open the app's Instagram → API setup with Unified login page, click Generate token for the.ootd.girl, copy it and ask Claude to save it as `INSTAGRAM_TOKEN`.

The site shows the latest posts from @the.ootd.girl once a feed source is configured (ADR 0007). You only do this once.

## Option A (recommended): Behold, Instagram login only

Meta's own developer site needs a Facebook login. Behold (https://behold.so) connects with your Instagram login instead and gives the site a read-only feed link.

1. **Make the account Professional.** In the Instagram app: Settings → Account type and tools → Switch to professional account → choose **Creator**. Behold cannot connect personal accounts.
2. **Sign up at https://behold.so** (free plan: up to 6 posts, updated daily). Use your email or Google; no Facebook needed.
3. **Connect Instagram.** In the Behold dashboard choose **Connect**, log in to Instagram as @the.ootd.girl and allow all the permissions it asks for.
4. **Create a JSON feed** (not a widget) for that account and copy its **feed URL**. It looks like `https://feeds.behold.so/AbC123xyz`.
5. **Send the feed URL to Claude.** It is read-only and contains no password or token, so it is fine to paste in chat. Claude saves it as the repository variable `BEHOLD_FEED_URL` and runs the update.

If you change your Instagram password later, reconnect the account in Behold.

## Option B: Meta app (needs a Facebook account)

Create a Meta app at https://developers.facebook.com/apps with the Instagram use case, add @the.ootd.girl under **API setup with Instagram business login**, generate a token and save it at https://github.com/theootdgirl/the-ootd-girl/settings/secrets/actions as the secret `INSTAGRAM_TOKEN`. Never paste that token in chat. Option A is used first if both are set.

## Tip

Put the look code (like `OOTD-0001`) in a caption and that post links straight to its shoppable look on the site.
