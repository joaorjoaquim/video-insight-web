# SummaryVideos

Paste the link of a YouTube video and get a summary you can check: every point keeps the words that were spoken and the second they were said.

**[summaryvideos.com](https://summaryvideos.com)** · [API repository](https://github.com/joaorjoaquim/video-insight-api)

![A finished summary: the central idea in large type, the text under it, and the video with its parts at the side](docs/images/public-page.webp)

It is free, in Portuguese and English, and made by one person.

## What it does

- **Summary that teaches.** A thesis, the content in order, and the points of each part. Not "the speaker talks about".
- **Proof.** Each point carries a quote found in the transcript. A point whose quote is not there is thrown away.
- **Mind map** drawn with plain DOM and SVG: pan, pinch, keyboard, and a press on any time plays the video there.
- **Transcript** that follows the video and can be searched without accents.
- **Take it away** as a PDF or Markdown, with a link for every time.
- **Public links** the owner opens and closes, each with its own card.

![The card of a shared summary: its central idea, and the line of the video split by its parts](docs/images/card.webp)

## How it is built

```mermaid
flowchart LR
  P[Browser] --> W[Next.js 15 on Vercel]
  P --> A[Fastify API on Vercel, São Paulo]
  A --> D[(Postgres on Neon, São Paulo)]
  A --> G[Gemini: transcript and analysis]
  A -. when Gemini fails .-> O[OpenAI]
  A -. missing passages .-> S[Supadata captions]
```

This repository is the site: Next.js 15 (App Router), React 19, Tailwind 4, Redux for the session and TanStack Query for the data.

Some decisions worth reading in the code:

| decision | where |
|---|---|
| Private pages paint at once and their requests wait for the session, instead of the other way round | `src/core/providers/GlobalProvider.tsx`, `src/lib/api/axios.ts` |
| One refresh at a time across tabs, and a sign-out that survives a lost request | `src/lib/auth/session.ts` |
| The mind map lays itself out without measuring the page, so the same drawing works on screen and on paper | `src/components/insights/idea-map-layout.ts`, `src/components/video/print-map.tsx` |
| One clock for the player, the parts and the transcript, without re-rendering them | `src/lib/video/playhead.ts` |
| A public page is cached until its owner closes the link, and the purge needs no secret because it only does what the API confirms | `src/app/v/[id]`, `src/app/api/shared/[id]/purge` |
| Colors, type and motion come from one set of tokens, checked for AA contrast in both themes | `src/app/globals.css` |

## Run it

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_BASE_URL, http://localhost:5000 by default
npm run dev
```

It needs the [API](https://github.com/joaorjoaquim/video-insight-api) running. Types and the build are checked on every push.

More about the structure, routes and conventions: [CLAUDE.md](CLAUDE.md).

## License

[MIT](LICENSE)
