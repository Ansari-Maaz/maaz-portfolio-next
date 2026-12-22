# Maaz Ansari — Portfolio

This repository is a deployable snapshot of the current Spider-Man themed portfolio preview, exported from the published site. The original Next.js JSX/TSX source is not in the published artifact; site-assets contains the compiled pages and client bundles. The worker template preserves the public GitHub contribution feed.

## Preview locally

Run `python3 -m http.server 8000 --directory site-assets`, then open http://localhost:8000. Static preview uses cached contribution data. Use the Worker build for the live contribution endpoint.

## Worker build

Run `python3 worker/build.py` to generate dist/server/index.js. The published ChatGPT Site is managed separately; a push to this GitHub repository does not redeploy it automatically.

Live portfolio: https://botmaaz.vercel.app/

Separate ChatGPT Site preview: https://maaz-portfolio-next-preview.jollyibex2048.chatgpt.site/

## Vercel

The Vercel deployment serves the same exported assets with the API adapter under api/github-calendar.js and routes in vercel.json. The calendar reads GitHub's public profile directly and uses the original daily intensity levels; offline data is explicitly marked as a saved snapshot. No private token is needed. The separate ChatGPT Site remains hosted and managed independently.
