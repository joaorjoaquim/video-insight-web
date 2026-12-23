# SummaryVideos — Project Context for AI

## What This Is

SummaryVideos is a Next.js 15 web app that lets users submit public YouTube links and receive AI-generated summaries, timestamped transcripts, key insights, and mind maps. Credits are consumed per submission and go back to 100 once a week; nothing is for sale.

Production URL: https://summaryvideos.com  
API base: configured via `NEXT_PUBLIC_API_BASE_URL` (default `http://localhost:5000`)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, Turbopack) |
| UI | React 19, TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui pattern, tw-animate-css |
| Icons | `@hugeicons/react` + `@hugeicons/core-free-icons` |
| State (client) | Redux Toolkit (`@reduxjs/toolkit`, `react-redux`) |
| State (server) | TanStack Query v5 (`@tanstack/react-query`) |
| Forms | Native `<form>` and React state |
| HTTP | Axios (with auth interceptor) |
| PDF export | The browser's print, on a sheet of its own (`components/video/print-sheet.tsx`) |
| Date utils | `Intl` via `toLocaleDateString(LOCALE_TAG[locale])` (`dayjs` still in package.json, unused; T0.14) |
| Validation schema | @sinclair/typebox |
| Component primitives | Radix UI (Dialog, Tabs, Label) |
| Page transitions | next-view-transitions (View Transitions API) |
| I18n | Custom React context (EN + PT-BR; no routing restructure) |

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                        # Landing page: static Server Component, one component per section (components/landing/)
│   ├── layout.tsx                      # Root layout: Inter font, GlobalProvider, AuthDialog
│   ├── globals.css                     # Tailwind v4 @theme tokens + CSS variables (light/dark)
│   ├── error.tsx                       # A page that broke: retry, way to the start, error code
│   ├── not-found.tsx                   # 404: one link, to the videos or to the start
│   ├── v/[id]/                         # Public page of a summary: page, not-found.tsx and card.png/ (its picture in a chat)
│   ├── api/shared/[id]/purge/route.ts  # Drops the copy of a page whose link was closed; the API calls it
│   ├── auth/callback/page.tsx          # Where a provider's sign-in lands: waits for the session check, reads only ?error=
│   └── (private)/
│       ├── layout.tsx                  # Private layout (passthrough, no auth guard)
│       ├── dashboard/page.tsx          # Dashboard: composer, videos in progress, shelf
│       ├── wallet/page.tsx             # Credits: balance, what it buys, when it comes back, history, invitation, code
│       └── submissions/[id]/page.tsx   # Submission detail: Summary / Mind map / Outline / Insights / Transcript tabs
│
├── components/
│   ├── AuthDialog.tsx                  # Host of the sign-in form: loads it on demand, reads ?ref= and ?error= from the address
│   ├── auth/                           # Signing in, one chunk outside the first load
│   │   ├── open-auth.ts                # useOpenAuth(): props of a button that opens the form; gives the focus back
│   │   ├── auth-sheet.tsx              # The Sheet: both modes, providers, notice, what was typed
│   │   ├── email-form.tsx              # E-mail and password: rules, errors by field, sending
│   │   └── google-logo.tsx
│   ├── layout/
│   │   ├── private-header.tsx          # Sticky header: brand, nav, balance, language, theme, account
│   │   ├── account-menu.tsx            # Account menu (role=menu, full keyboard), desktop
│   │   ├── mobile-menu.tsx             # Phone menu in a Sheet, loaded on its own
│   │   ├── header-controls.tsx         # LanguageButton and ThemeButton, shared with the landing
│   │   ├── message-page.tsx            # Form of the 404, the error pages and SessionUnreachable; uses no provider
│   │   ├── missing-page.tsx, broken-page.tsx   # What not-found.tsx, and error.tsx and global-error.tsx, show
│   │   └── brand.tsx                   # Mark and name
│   ├── submissions/
│   │   ├── composer.tsx                # Link field: takes the link out of a pasted or typed text, preview, price, every refusal in its own words (aria-invalid only when it is about the link)
│   │   ├── use-submission.ts           # One submission at a time, one request per press; offline says so and sends nothing; no answer in 20 s → "look first"; refusal code → message
│   │   ├── submission-list.tsx         # In progress, then the shelf; toolbar from 7 videos on; states
│   │   ├── processing-card.tsx         # A video followed live: step, percentage, what went wrong
│   │   ├── submission-card.tsx         # FinishedCard and FailedCard (reason and retry by failureCode)
│   │   ├── video-thumbnail.tsx         # Picture from the link, duration badge
│   │   ├── use-progress.ts             # A video followed live, for its row and for its page; TROUBLE: the sentence of each trouble of the poll
│   │   └── failures.ts                 # failureCode → reason and whether retrying helps
│   ├── credits/                        # The credits page: history.tsx, redeem-code.tsx, invite.tsx
│   ├── video/                          # A video's page
│   │   ├── finished-view.tsx           # Title, player, tabs, parts; where each thing goes is CSS (.video-page)
│   │   ├── summary-panel.tsx, insights-panel.tsx, transcript-panel.tsx
│   │   ├── parts-list.tsx, seek-button.tsx, video-actions.tsx
│   │   ├── share-link.tsx              # The owner's button: opens, copies, sends and closes the public link
│   │   ├── shared-view.tsx, video-slot.tsx, report-form.tsx   # What a visitor sees on /v/[id]
│   │   ├── print-map.tsx               # The mind map on landscape pages of the document, as many as keep it readable
│   │   ├── print-sheet.tsx             # The document, on paper or PDF; mounted only while printing
│   │   └── processing-view.tsx, failed-view.tsx
│   ├── insights/
│   │   ├── idea-map.tsx                # Shell of the Mapa and Roteiro tabs: data, empty state, renders the view it is given
│   │   ├── idea-canvas.tsx             # Mind map: center, branches, leaves, drawn links; pan/zoom from 720 px, in the page flow below
│   │   ├── idea-outline.tsx            # Linear view of the same parts: the video line + parts grid
│   │   ├── idea-map-layout.ts          # Pure layout (no DOM measuring) + SVG link paths
│   │   ├── idea-map-data.ts            # toParts (merges duplicate branches), time formatting, step length
│   │   ├── idea-map-icons.tsx          # Small inline SVG icon set
│   │   ├── use-map-camera.ts           # Pan, zoom, pinch and framing; camera in a ref, written to the DOM
│   │   ├── use-animated-layout.ts      # requestAnimationFrame interpolation between layouts
│   │   └── use-idea-map-play.ts        # Clock of "Percorrer" (walk-through), shared by both views
│   ├── landing/                        # See "Landing page"
│   └── ui/
│       ├── sheet.tsx                   # Modal: bottom sheet with pull-to-close below 768 px, centered dialog above
│       ├── scroll-to-top.tsx           # Fixed scroll-to-top button (appears after 400px scroll)
│       ├── tabs.tsx                    # Radix Tabs wrapper
│       ├── input.tsx                   # Input field
│       └── label.tsx                   # Form label
│
├── hooks/
│   ├── use-theme.ts                    # Current theme + toggle
│   ├── use-sheet-drag.ts               # Pull-to-close gesture of the Sheet
│   ├── use-keyboard-inset.ts           # Keeps a Sheet with a field above the phone's keyboard
│   └── use-header-rule.ts              # True once the page scrolled under the header
│
├── core/
│   ├── store.ts                        # Redux store (auth + dialog reducers)
│   ├── hooks.ts                        # useAppDispatch, useAppSelector typed hooks
│   ├── providers/
│   │   ├── GlobalProvider.tsx          # Redux Provider + QueryProvider + AuthInitializer
│   │   └── QueryProvider.tsx           # TanStack QueryClient with retry logic + devtools
│   └── slices/
│       ├── authSlice.ts                # Auth state: user, token, isAuthenticated; loginUser/signupUser/fetchProfile thunks
│       └── dialogSlice.ts             # Dialog state: isOpen, mode (login|signup), notice
│
├── lib/
│   ├── shared.ts                       # GET /shared/:id for the page, its metadata and its card, in one cache tag
│   ├── utils.ts                        # cn() (clsx+twMerge), formatDuration(seconds→"M:SS")
│   ├── api/
│   │   ├── axios.ts                    # Axios instance: waits for the session, adds the token, renews it once on a 401
│   │   ├── authApi.ts                  # signup, login, getProfile, getOAuthUrl, getCredits, redeemPromoCode, getReferralInfo
│   │   ├── videoInsightApi.ts          # submitVideo, getVideos, getVideo, getVideoStatus
│   │   ├── poll-trouble.ts             # Pure rule of a failed status poll: offline only with the browser offline, server otherwise (slower after three), gone at a 403/404. Table: scripts/poll-trouble.test.mjs in the workspace
│   │   └── hooks.ts                    # TanStack Query hooks: useVideos, useVideo, useVideoStatus (returns `trouble`), useSubmitVideo (never repeated, never parked offline), useCredits, useRedeemPromoCode, useReferralInfo
│   ├── auth/                           # session.ts (see Session), next-path.ts (the place to return to, the list of private pages), password-rules.ts, auth-error.ts (answer of the API → code), invite.ts (?ref=)
│   ├── credits/                        # video-price.ts, history.ts
│   ├── i18n/
│   │   ├── config.ts                   # Plain module (server-safe): Locale, DEFAULT_LOCALE ("pt-br"), LOCALE_TAG
│   │   ├── translate.ts                # translate(locale, key), server only: it holds both languages
│   │   ├── words.ts                    # loadWords(locale): English is fetched on demand
│   │   ├── index.tsx                   # I18nProvider, useT(), useI18n() hooks; saved choice in localStorage, no browser detection
│   │   └── locales/
│   │       ├── en.ts                   # English translations (~120 keys)
│   │       └── pt-br.ts               # Portuguese (Brazil) translations
│   └── utils/
│       ├── date-formatter.ts           # formatSubmissionDate(iso, locale) → "24 de nov. de 2026" / "Nov 24, 2026"
│       ├── youtube.ts                  # Link → id (same rules as the API), picture, oEmbed; linkIn, videoIdIn, linkInPaste: the link inside a text (table: scripts/link-in.test.mjs in the workspace)
│       ├── clean-title.ts, search-text.ts, sticky-top.ts
│
└── types/
    ├── auth.ts                         # User, AuthState, LoginFormData, SignupFormData, AuthDialogState
    ├── submission.ts                   # Submission, Summary, Transcript, Insights, MindMap types
    └── api.ts                          # (placeholder) Video type
```

---

## Routes

| Route | Auth | Description |
|---|---|---|
| `/` | Public | Landing page; auto-redirects to `/dashboard` if authenticated |
| `/dashboard` | Private | Composer + videos in progress + shelf. Paints before the session is known |
| `/wallet` | Private | Credits ("Créditos"): balance, history by video, invitation, promo code |
| `/account` | Private | Takes a copy of everything (`lib/api/account.ts`, ten videos a page) and deletes the account, which asks for the e-mail typed |
| `/submissions/[id]` | Private | Summary / Mind map / Outline / Insights / Transcript tabs for a completed video |
| `/v/[id]` | Public | A summary whose owner opened a link. Static, revalidated every 5 min, `noindex`, in the language of the analysis |
| `/auth/callback` | Public | End of a provider's sign-in. The cookie says who it is, never the address |

> **Note:** The `(private)` route group layout is a passthrough — it has no auth guard. Auth is enforced implicitly by Redux state and the `GlobalProvider` `AuthInitializer`, but there is no middleware-level route protection.

---

## State Architecture

### Redux (global client state)
```
store
├── auth: AuthState
│   ├── user: User | null
│   ├── token: string | null       ← synced to localStorage + cookie
│   ├── isAuthenticated: boolean
│   ├── isLoading: boolean
│   └── error: AuthError | null     ← a code, never the API's text
└── dialog: AuthDialogState
    ├── isOpen: boolean
    ├── mode: 'login' | 'signup'
    └── notice: AuthNotice | null
```

### TanStack Query (server state)
| Query key | Hook | Description |
|---|---|---|
| `["videos"]` | `useVideos` | All user submissions (30s stale) |
| `["video", id]` | `useVideo`, `usePrefetchVideo` | Single video: 5 min when completed, never from cache otherwise; fetched on hover, focus or touch of its card |
| `["video-status", id]` | `useVideoStatus` | Every 2 s with one video in progress and one more second for each other; stops while the tab is hidden and asks at once when it returns |
| `["credits"]` | `useCredits` | Credits + transaction list (30s stale) |
| `["referral"]` | `useReferralInfo` | Referral code, URL, count, credits earned (5 min stale, no retry) |

---

## API Endpoints

All requests go to `NEXT_PUBLIC_API_BASE_URL`. Auth token added as `Authorization: Bearer <token>` via Axios interceptor. 401 responses clear token and redirect to `/`.

| Method | Path | Description |
|---|---|---|
| POST | `/auth/signup` | Create account; accepts optional `referralCode` in body |
| POST | `/auth/login` | Login → returns `{ user, token }` |
| GET | `/user/profile` | Current user data |
| GET | `/user/referral` | Referral code + URL + stats |
| GET | `/auth/oauth/:provider` | OAuth redirect (`google` \| `discord` \| `github`) |
| GET | `/credits` | Credits balance + paginated transactions |
| POST | `/credits/redeem` | Redeem a promo code → `{ credits, coinsAdded, message }` |
| POST | `/video` | Submit video URL |
| GET | `/video` | List all user videos |
| GET | `/video/:id` | Get video detail (summary, transcript, insights, mindMap) |
| GET | `/video/:id/status` | Polling endpoint: `{ status, progress? }` |
| POST, DELETE | `/video/:id/share` | Open or close the public link → `{ shareId }`, `{ purged }` |
| GET | `/shared/:id` | What a link shows; asked by the server only, 404 unknown, 410 closed |
| POST | `/shared/:id/report` | Report of a visitor, plain `fetch` without credentials |

### Video Statuses
`pending` → `downloaded` → `transcribing` → `completed` | `failed`

---

## Design System

- **Colors:** Tailwind CSS v4 OKLCH tokens via CSS variables in `globals.css`. Primary accent: indigo/purple (`#6366f1`, `#7E1DFD`). Brand gradient: orange→purple (`#F2A240 → #af65ab → #7E1DFD`).
- **Radius:** `--radius: 0.625rem` (base), with `sm/md/lg/xl` scale
- **Typography:** Inter (Google Fonts)
- **Dark mode:** class `.dark` on `<html>`, set before the first paint by `THEME_SCRIPT` (`src/lib/theme.ts`): the saved choice (`localStorage.theme`) or the device's scheme, in sync between tabs. Components use `useTheme()`; nothing else touches the class. Paper is always light and white: the dark tokens live in `@media not print`. Only a finished video has a document of its own (`PrintSheet`); any other page prints as it is on screen
- **Surfaces:** page `--briefing-bg`, cards and fields `--surface-raised`, hover `--surface-hover`, `--shadow-card` and `--shadow-pop`. No `bg-white`/`zinc-*`
- **Spacing/layout:** max-w-7xl containers with px-4 padding, responsive grid layouts
- **Component style:** shadcn/ui pattern — CVA variants, Radix primitives, `cn()` utility

---

## Known Bugs

### 1. ✅ Fixed: Duplicate video submission on URL processing
**File:** `src/app/(private)/dashboard/page.tsx`  
**Issue:** When a user submits a video URL, the API call fires twice, creating two separate video entries in the database.  
**Likely cause:** `useSubmitVideo` mutation triggered more than once — possible double-render or missing guard in the submit handler.  
**Fix:** Added `submitVideoMutation.isPending` guard to `handleProcessVideo` function to prevent re-firing mutations during in-flight requests.

### 5. ✅ Fixed: No route-level auth guard
**File:** `src/middleware.ts`  
**Fix:** `src/middleware.ts` added with `PROTECTED_ROUTES` array covering `/dashboard`, `/wallet`, `/submissions`. Checks `auth_token` cookie (with Authorization header fallback), redirects to `/` if absent. Includes security headers and legacy URL redirects.

### 6. ✅ Fixed: `setAuthDialogState` dead code
**File:** `src/core/slices/authSlice.ts`  
**Issue:** Empty reducer superseded by `dialogSlice`. Safe to delete.  
**Fix:** Code was already removed from authSlice.ts (only `logout`, `clearError`, and `setOAuthSession` remain). No references found in codebase.

### 7. ✅ Fixed: `exampleSlice.ts` unused
**File:** `src/core/slices/exampleSlice.ts`  
**Issue:** Not wired into the Redux store. Dead code.  
**Fix:** File never existed in the codebase. store.ts only imports authReducer and dialogReducer. No references to exampleSlice found.

### 8. ✅ Fixed: AuthDialog custom modal instead of Radix Dialog
**File:** `src/components/auth/auth-sheet.tsx`  
**Fix:** The form is in the shared `Sheet` (Radix Dialog): focus trap, Esc, name, focus back to the button that opened it (T2.4).

### 12. ✅ Fixed: No GitHub OAuth button in AuthDialog
**File:** `src/components/AuthDialog.tsx`  
**Issue:** The API supports GitHub OAuth (`GET /auth/oauth/github`) but the auth dialog only shows Google and Discord buttons. `getOAuthUrl()` in `authApi.ts` is typed for `"google" | "discord"` only. Users can still link GitHub manually via the wallet claim form.  
**Fix:** Widened `getOAuthUrl` type to include `"github"`, updated `handleOAuth` parameter type, changed grid from 2 to 3 columns, and added GitHub button with SVG icon next to Discord button.

### 16. ✅ Fixed: Referral URL param not parsed on signup
**File:** `src/components/AuthDialog.tsx`, `src/types/auth.ts`, `src/lib/api/authApi.ts`  
**Issue:** The API accepts `referralCode` in `POST /auth/signup`, but the frontend never reads `?ref=` from the URL when the signup dialog opens. Users who follow a referral link get no referral attribution.  
**Fix:** Added `referralCode` state to `AuthDialog`. Added `useEffect` to read `?ref=` from URL on mount. Updated `SignupFormData` interface to include optional `referralCode`. Updated `SignupData` in authApi to include optional `referralCode`. On signup, payload includes referral code if present in URL.

### 17. ✅ Fixed: `getOAuthUrl` typed for Google/Discord only
**File:** `src/lib/api/authApi.ts` line ~80  
**Issue:** Function signature is `getOAuthUrl(provider: "google" | "discord")` — `"github"` is excluded.  
**Fix:** Widened to `"google" | "discord" | "github"`. Done as part of bug #12 (GitHub OAuth button).

### 18. ✅ Fixed: No `middleware.ts` — private routes unprotected at router level
**Files:** `src/middleware.ts`, `src/app/(private)/layout.tsx`  
**Issue:** Private routes (`/dashboard`, `/wallet`, `/submissions/*`) had no Next.js middleware guard. Auth was enforced only via Redux state + Axios 401 interceptor. Unauthenticated direct-URL access would hit the API before being redirected.  
**Fix:** Added `src/middleware.ts` with `matcher` for `/dashboard/:path*`, `/wallet/:path*`, `/submissions/:path*`; redirects to `/` if no `auth_token` cookie. Also includes legacy URL redirects (trailing slashes, common typos), header-based Bearer token fallback, and security headers (CSP, X-Frame-Options, Referrer-Policy).

### 20. ✅ Fixed: "Process Video" button text hardcoded in `video-preview.tsx`
**File:** `src/components/submissions/video-preview.tsx` line ~96  
**Issue:** Button label is a hardcoded English string, not using the i18n `t()` hook.  
**Fix:** Replaced "Process Video" with `t("dashboard.submit.button")` and "Cancel" with `t("dashboard.submit.cancel")`. Added `useT()` hook import and initialization. Added `dashboard.submit.cancel` key to both en.ts and pt-br.ts locale files.

### 26. ✅ Fixed: Smooth scroll not working
**File:** `src/app/globals.css`  
**Issue:** Anchor links and scroll-to-top triggered instant jumps instead of smooth scrolling.  
**Fix:** Added `html { scroll-behavior: smooth; }` before the `:root` CSS variables block.

### 27. ✅ Fixed: Profile API called repeatedly, causing loading flicker
**File:** `src/core/slices/authSlice.ts`  
**Issue:** `fetchProfile.pending` set `state.isLoading = true` on every background refresh, causing unnecessary re-renders and UI flicker. Multiple in-flight dispatches could also race.  
**Fix:** Removed `state.isLoading = true` from `fetchProfile.pending` case (only initial auth sets it). Added `condition` option to `fetchProfile` thunk to skip dispatch if `auth.isLoading` is already true, preventing concurrent fetches.

### 29. ✅ Fixed: Dashboard submit form not responsive (horizontal row only)
**File:** `src/app/(private)/dashboard/page.tsx`  
**Issue:** URL input + submit button always rendered as a flex row, causing the button to shrink below usable tap size on mobile.  
**Fix:** Changed submit row to `flex-col sm:flex-row` with `w-full sm:w-auto` on the button so it stacks vertically on xs and returns to row layout on ≥640px.

---

## Data Flow: Video Submission

1. Paste: the id comes out of the link at once (`videoIdIn`; a pasted message is replaced by its YouTube link, `linkInPaste`) and shows its picture; the title follows from oEmbed. Nothing of this blocks sending
2. `useSubmission().submit()` → `POST /video`. A refusal carries a `code`, and each code has a sentence (`composer.error.*`)
3. The answer goes to the top of `["videos"]` (the same link twice is the same video) and `ProcessingCard` follows `/video/:id/status`
4. On the end, `useSettleVideo` moves it to the shelf and fetches the finished video, so that it opens already loaded; a failure refreshes the balance

### The player and what follows it
- `VideoPlayer` is one element for the whole visit: the row on a phone, the stuck player, the side column and the corner of the map tab are CSS positions of it. Moving an iframe in the page starts it over
- The time goes to a `Playhead` (`src/lib/video/playhead.ts`), outside React: only the line and the part being played render again

### Session and requests
- Every request waits for the first `/auth/refresh` unless there is a token already; without a session it ends in `NoSessionError` and never reaches the network (`src/lib/api/axios.ts`)
- `src/lib/auth/session.ts` is the only place that renews, opens or ends a session: one refresh per tab, in turn across tabs (`navigator.locks`), and an answer asked before somebody got in or out is dropped. Signing out shows at once and reaches the API on its own; until it does, `localStorage.sv_signed_out` keeps the next load from refreshing. Tabs tell each other by `BroadcastChannel`. Proved by `scripts/session-check.mjs` in the workspace, with the real API and a local Postgres
- Only a 401 from the refresh signs the person out. No answer at all (API down, offline) shows `SessionUnreachable` on private pages
- A logout clears the query cache
- Back to the place after signing in (`src/lib/auth/next-path.ts`, T3.7): a private address asked for without a session cookie is sent by the middleware to `/?next=<path>`; `AuthDialog` keeps the place in `sessionStorage["sv_next"]` (30 minutes, read once), takes `next` out of the address and opens the sheet saying why; `LandingEffects` and the callback page go there after the sign-in. `safeNext` is an allow-list and the only barrier against an open redirect: private pages of this site, plain characters, nothing else. Its table is `scripts/next-path.test.mjs` in the workspace; the browser probe is `scripts/next-check.mjs`
- An expired session is not a sign-out: `auth.hasExpired` is set when the API refuses a session this browser remembered, or a request in the middle of a visit, and the person goes to `/?next=<path>&error=session_expired` (the sheet says "Sua sessão expirou…"). A sign-out the person asked for, here or in another tab, goes to `/` with nothing

### Landing page
- `src/app/page.tsx` is a static Server Component. Interface sentences go through `<Text k="…">`, which follows the language button; a section that reads the recorded result is a client component that calls `useExample()`
- `src/content/landing-example.ts` holds one real analysis in both languages, never edited, only cut. It is written by `scripts/landing-example.mjs` in the workspace (which video, which second opens the page, which three points, which passage); the two pictures of its PDF by `scripts/landing-pdf.mjs`. The browser must not import a value from it (it would carry both languages): Portuguese comes by props from the page, English through `english-example.tsx`, fetched when the page is in English
- `landing-player.tsx` is one player and one playhead for the page: any time calls `usePlayer().seek(seconds)`. The player is a fixed dock, mounted at the first press and never moved
- The map is drawn on the server in two shapes (`map-drawings.tsx`, the product's own layout) and a container query shows one. `explorable-map.tsx` puts the live map in the same box on request
- Its form is the line of the example's video (`video-line.tsx`): a stretch per part, a notch per point, a mark where the player is. It sticks under the header, and the opening point hangs from its second on it (`--at`, `--tick-x` in `landing.css`). Direction and rules of motion: `docs/DECISIONS.md` D-044
- Styles live in `src/app/landing.css`, loaded by this route only. Orange means "plays from here" and the main button, nothing else. Nothing moves by itself: only the player's time, a pointer or finger, or the scroll
- Probe: `scripts/landing-check.mjs` in the workspace; it reads the copy from the table of `docs/specs/T3.1.md`

### Public page of a summary
- `/v/[id]` is drawn once and kept; a view costs nothing to the API. On `/v/` without the `sv_session` cookie `GlobalProvider` does not check the session, so every link that leaves the page is a plain `<a>` and the next page checks it
- Closing: the API marks the link and calls the purge route, which asks the API again without cache and only then clears the tag `share:<id>`. If that fails the page expires by itself
- A closed link is 404 in the page (the App Router has no 410) and 410 in the card

---

## Conventions

- All pages are `"use client"` components
- Redux state accessed via `useAppSelector((state: any) => state.auth)` — typed as `any` (tech debt)
- API hooks in `src/lib/api/hooks.ts`, raw API fns in `src/lib/api/videoInsightApi.ts` and `authApi.ts`
- Utility classes always via `cn()` from `src/lib/utils.ts`
- Dates always pass the app locale: `formatSubmissionDate(iso, locale)` or `toLocaleDateString(LOCALE_TAG[locale], …)`; never `toLocale*()` without a locale (it follows the OS)
- Duration formatting via `formatDuration(seconds)` in `src/lib/utils.ts`
- Copies are Markdown (`src/lib/video/to-markdown.ts`); titles on screen go through `cleanTitle()`
- A time is shown only when the API measured it (`hasRealTimes` in `src/lib/video/transcript.ts`): rows from before version 2 may hold times worked out from the length of the text

---

## I18n

Language support is implemented via a lightweight React context — no URL restructuring, no next-intl.

- **Default (D-030):** PT-BR for every visitor without a saved choice. The server HTML is always PT-BR with `<html lang="pt-BR">`, PT-BR metadata, Open Graph (`og:locale` pt_BR, alternate en_US), JSON-LD and the generated card `src/app/opengraph-image.tsx` (fonts in `assets/og/`, OFL). The page stays static: no `cookies()`/`headers()`.
- **Config:** `src/lib/i18n/config.ts` (no "use client", so Server Components can import it): `DEFAULT_LOCALE`, `LOCALE_TAG` (BCP 47 for `lang` and `Intl`).
- **Server text:** `translate(locale, key)` from `src/lib/i18n/translate.ts`, for metadata, cards and Server Components. It holds both languages: a client file that imports it sends English (about 6 kB) to everybody.
- **Provider:** `src/lib/i18n/index.tsx` — wraps the app in `layout.tsx` via `<I18nProvider>`; server and first client render use Portuguese (no hydration mismatch). English is a chunk of its own, fetched before React starts when "en" is saved, or at the first sign of a press on the button; words, `locale` and `<html lang>` change in the same paint. If it cannot be fetched the page stays in Portuguese and the next press asks again.
- **Fixed language:** `<I18nProvider locale words>` around a part of a page (the shared summary) ignores the saved choice; put `lang` on its element. For English the server passes the words too, so the first render in the browser has them.
- **Hooks:** `useT()` returns the translation function; `useI18n()` returns `{ locale, setLocale, t }`.
- **Locales:** `src/lib/i18n/locales/en.ts` (English) + `pt-br.ts` (Portuguese Brazil)
- **Persistence:** `localStorage.locale` holds only an explicit choice; `navigator.language` is not read.
- **Toggle UI (T3.13):** `LanguageButton` shows both codes, `PT EN`, with the language of the page strong (weight and underline); one press switches. Its name is `lang.switchTo` ("Mudar para English (PT EN)"), which ends with the visible text. The landing's button is visible at every width.
- **Probe:** `node scripts/lang-check.mjs` (workspace root, needs the mock and a web server).

When adding new UI strings, add the key to both locale files before using `t("key")`.

---

## Motion & Animations

CSS only, no animation library. Three rules (`docs/DECISIONS.md` D-044 and D-045), probed by `scripts/motion-check.mjs` in the workspace:

1. **Nothing moves by itself.** The only loop is a loader (`.bars-loader`, `.skeleton`, the LED of a video being transcribed). What is on the page when it arrives does not animate in; what a person's action brings (sheet, menu, a tab they pressed, the card of a video just sent, the next page) may enter.
2. **One curve, three durations.** `--ease-out` with `--d-instant` (100 ms), `--d-fast` (200 ms) or `--d-normal` (350 ms). What follows time and not a gesture (a progress bar, the mark of the player) moves linearly. Every `button` and `a` answers in 100 ms by default.
3. **Reduced motion: nothing travels.** `globals.css` ends with one block that switches off every transition and every animation but the fade of what the person opened or closed and the loader, which breathes. It is the net for the whole app; new code keeps its own motion inside `@media (prefers-reduced-motion: no-preference)`, as `landing.css` does. JS scrolls ask `prefersReducedMotion()` (`src/lib/utils/reduced-motion.ts`) at each press.

- **Page transitions:** `next-view-transitions` wraps `<html>` in `layout.tsx` (native View Transitions API).
- **Not under these rules yet:** the idea map block of `globals.css` (its own timings, already still under reduced motion) and the settle of the sheet's pull (`hooks/use-sheet-drag.ts`).


---

## Development

```bash
npm install
npm run dev        # next dev --turbopack on port 3000
npm run build      # next build
npm run lint       # next lint
```

Environment variable: `NEXT_PUBLIC_API_BASE_URL=http://localhost:5000`

> **Dependencies:** npm only (`package-lock.json`; CI and Vercel run `npm ci`). Next.js stays on the 15.5 line with its security releases. `overrides.postcss` replaces the vulnerable copy that Next pins; drop it when Next takes a patched one. `npm audit` was at 0 on 2026-12-23.
