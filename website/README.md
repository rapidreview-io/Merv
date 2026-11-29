# runmerv.com front door

The Vercel project `runmerv` serves runmerv.com from this folder. It holds no page of its own any more: the landing
page and the whole product are the board app's (`merv-desktop` repo, `hosted/packages/ui/web/board-app`), served by
the Azure board server. `vercel.json` routes:

- `/` → 307 to `/ui/`, the landing page for anyone signed out.
- `/board-guest` and `/board-guest/voice` (the landing page's live demo) → the board server, with the header
  `x-merv-proxy` set from the project's environment variable `MERV_GUEST_PROXY_SECRET`. The board server believes
  Vercel's `x-vercel-forwarded-for` only when that header matches its own `MERV_GUEST_PROXY_SECRET`, so each visitor
  has their own allowance. Without it every visitor shares one allowance per Vercel edge address.
- `/ui`, `/ui/`, `/desk/` and everything else → the board server.
- Only `robots.txt`, `sitemap.xml` and `favicon.svg` are served from here (`public/`).

The secret is never written in this repository (it is public). Set it in Vercel › runmerv › Settings › Environment
Variables (Production), and the same value in `/etc/merv-board/env` on the board server, then redeploy both.

`npm test` checks these promises in `vercel.json`. The previous research site lives in git history (before this
change); `git revert` of this commit brings it back.
