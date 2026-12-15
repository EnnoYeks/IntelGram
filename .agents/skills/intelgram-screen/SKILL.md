---
name: intelgram-screen
description: "Build an IntelGram screen so it works on a cheap phone. Use for pages, forms, photos, and the feed in EnnoYeks/IntelGram. Not for SQL or other apps."
type: workflow
lifecycle: active
---

# IntelGram Screen

Taken from Vercel's React and Next.js performance skill, cut down for this app. `one-town-ship` still decides whether the screen should exist.

## Rules

1. One job on the page. Do not add a second task because the file is already open.
2. The feed is a server read. The publish form is the client part. Do not fetch the feed in the browser after the page loads.
3. Do not chain requests. If two reads are both needed, start them together.
4. Do not add a library for a screen the market walk does not use. The map library waits until the pin step.
5. A photo is compressed in the browser to JPEG or WebP before upload. Reject the post if there is no photo.
6. Every input has a label. Errors use `role="alert"`. A failed or logged-out submit clears the busy state and does not leave the button stuck.
7. The page is usable at 360px wide. No hover-only actions. Buttons are at least 44px tall.
8. Do not load the whole catalog, messages, or presence history on the home page.

## Check

Open the changed page and name the one job it does. If you cannot, remove the extra part.
