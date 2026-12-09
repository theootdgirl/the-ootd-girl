# Instagram feed setup (owner steps)

The site shows the latest posts from @the.ootd.girl once a token is saved (ADR 0007). You only do this once.

1. **Make the account Professional.** In the Instagram app: Settings → Account type and tools → Switch to professional account → choose Creator (or Business).
2. **Create a Meta app.** Go to https://developers.facebook.com/apps, sign in, choose **Create app**, pick the **Instagram** use case ("Manage messaging & content on Instagram"), and name it "The OOTD Girl site".
3. **Add your account.** In the app, open **Instagram → API setup with Instagram business login**, then under **Generate access tokens** choose **Add account** and log in as @the.ootd.girl. Allow the basic profile and media permissions.
4. **Generate the token.** Click **Generate token** next to the account and copy it. It is a long-lived token (60 days); the site refreshes it every day after that.
5. **Save it in GitHub, not in chat.** Open https://github.com/theootdgirl/the-ootd-girl/settings/secrets/actions → **New repository secret** → Name `INSTAGRAM_TOKEN` → paste the token → **Add secret**.
6. **Run it.** Open https://github.com/theootdgirl/the-ootd-girl/actions/workflows/pages.yml → **Run workflow**. A few minutes later the posts appear on the home page.

Tip: put the look code (like `OOTD-0001`) in a caption and that post links straight to its shoppable look on the site.

Never paste the token into chat, email or any file. If it leaks, go back to step 4, generate a new one and replace the secret.
