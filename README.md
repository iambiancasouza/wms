# Where's My Skincare (WMS)

<p><img alt="EN" src="https://img.shields.io/badge/EN-3A6B4D?style=for-the-badge"> <a href="README.pt-BR.md"><img alt="Mudar para português" src="https://img.shields.io/badge/PT--BR-6B7280?style=for-the-badge"></a></p>

![WMS cover: the app in a phone frame next to the QR code for opening it on a phone](screenshots/00-cover.jpg)

A PWA for organizing skincare: a product collection, morning and night routines, aesthetic procedures, favorites, a history of finished products and a daily log of how your skin is doing.

Built for phones: it can be installed on the home screen, sends push reminders, shows its own screen when offline and adds products through the camera with built-in AI (barcode or a photo of the packaging). On large screens, the app appears inside a phone-width frame, next to a QR code for opening it on a phone.

**Production:** [wheresmyskincare.app](https://www.wheresmyskincare.app)

The app's interface is in Brazilian Portuguese.

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Running locally](#running-locally)
- [Environment variables](#environment-variables)
- [Commands](#commands)
- [Architecture](#architecture)
- [Routes](#routes)
- [Database](#database)
- [Deployment](#deployment)
- [Known limitations](#known-limitations)
- [License](#license)

## Screenshots

Click an image to enlarge it.

| | |
| --- | --- |
| **First access**<br>[![Splash screen, welcome page, sign-in and sign-up](screenshots/01-first-access.jpg)](screenshots/01-first-access.jpg) | **Home**<br>[![Home, app install prompt, skin mood and notifications panel](screenshots/02-home.jpg)](screenshots/02-home.jpg) |
| **Adding products with AI**<br>[![Packaging photo, AI reading and the recognized product](screenshots/03-ai-product-scan.jpg)](screenshots/03-ai-product-scan.jpg) | **Logging a routine**<br>[![Today's routine, routine editing and timeline with the day streak](screenshots/04-routine-log.jpg)](screenshots/04-routine-log.jpg) |
| **My collection**<br>[![Products in the collection, add menu and category filter](screenshots/05-my-collection.jpg)](screenshots/05-my-collection.jpg) | **Managing products**<br>[![Product editing, review when finishing a product and finished products history](screenshots/06-product-management.jpg)](screenshots/06-product-management.jpg) |
| **Favorites and profile**<br>[![Favorites mosaic and profile with summary and most used products](screenshots/07-favorites-and-profile.jpg)](screenshots/07-favorites-and-profile.jpg) | **Push notifications**<br>[![Simulation of reminders arriving on the phone's lock screen and home screen with the app closed](screenshots/08-push-notifications.jpg)](screenshots/08-push-notifications.jpg) |

## Features

### Account

- Sign-up and sign-in with email and password or with Google; password recovery through an email link.
- The session is stored on the device and refreshed automatically. Collection, Routine, Favorites and Profile require sign-in; signed-out visitors see an invitation to sign in.
- **Onboarding:** a 3-step questionnaire (date of birth, skin type, concerns) that appears 10 seconds after sign-in until it is answered.
- **Account deletion:** removes data, photos and the login after the user types `EXCLUIR` ("delete").

### Home (`/`)

- Greeting, a notification bell with a counter and a **"How is your skin today?"** button: up to 2 of 6 states (radiant, dry, oily, acne-prone, sensitive, dull), one entry per day.
- An **Add** button with shortcuts to add a product (with direct access to the scanner) or a procedure.
- A monthly calendar showing the days with routines, plus **Morning** and **Night** buttons that turn into **Edit** once that day's routine exists.

### Logging a routine

- Products from the collection, grouped by category; tap to add or remove, drag to reorder. A notes field.
- Arrows to log or correct other days. Saving with no products deletes that day's routine.
- On save: a **Sealed** product used for the first time becomes **In use** (with an opening date and a notification); a **Paused** product asks for confirmation and goes back to **In use**.

### Collection (`/collection`)

- Search by name or brand, with **Products** and **Procedures** tabs and filters (category or status).
- **Products:** cards with photo, status, stock and opening date; infinite scroll; animated favoriting.
- **Adding and editing:** photo, name, brand, category (14 options), time of use, quantity, price (BRL), status, opening date, expiry date and notes. Pausing records the pause date.
- **"Finished":** a 1–5 rating, whether you would buy it again and a review. If there is another unit, it becomes a new sealed bottle; if it was the last one, the product leaves the collection and goes to the history.
- **Procedures:** grouped by month, with type, professional, date, next session, price and notes; status **Scheduled**, **In progress** or **Done**.

### Scanner (`/collection/scan`)

Product entry with **built-in AI** (Google Gemini): a full-screen camera, kept open between reads, identifies the product and fills in the form on its own.

1. **Barcode:** looks it up in the app's own catalog (`product_catalog`) and, if it is not there, in Open Beauty Facts and SI5 Global; the result is saved to the catalog and fills in the form.
2. **Packaging photo:** if the barcode is not found (or there is none), the user photographs the product and Gemini reads the brand, name and category.
3. **Web photo:** the server searches for images of the product (Serper, with SerpApi as a fallback) and Gemini picks the one that shows the same product in a clean shot. Without a search key, the product keeps the photo the user took.

Barcodes entered by hand are also added to the catalog (without a photo) for the next person.

### Routine history (`/routines`)

- A **streak** of consecutive days with the next milestone (7, 14, 21, 30, 50, 100, 365).
- A **timeline** by day, with **Repeat today** to reuse an older routine.
- A **calendar** with morning and night marked separately; tapping a day opens its details.

### Favorites (`/favorites`)

A mosaic of favorites, sorted by how often they appear in routines; the most used one is featured.

### Profile (`/profile`)

- A card with photo, age, skin type and join date.
- A carousel of stats: products (total, in use, sealed, expiring within 30 days), finished products and average duration, procedures, routines this week, current and best streak, and skin states over the last 7 days.
- The 10 most used products.
- **Finished (`/profile/finished`):** a yearly summary and a list by month; **Again** returns the product to the collection.
- Notification preferences, edit profile, sign out, Privacy Policy and Terms of Use.

### Notifications

- **Bell:** the last 50 notifications; swipe to delete, closing the panel marks them as read.
- **Push:** the server checks every 15 minutes, in each user's time zone. Every reminder also goes to the bell.

| Reminder | When |
| --- | --- |
| Morning / night routine | At the chosen time (default 08:00 and 21:00), if that period's routine has not been logged |
| Streak at risk | 19:00, with no routine that day and a streak of 2 days or more |
| Product about to expire | 10:00, 30 days before and during the last week (several products become one notification) |
| Procedure | The evening before at 19:00 and on the day at 08:00 |
| Paused product | 10:00, after 30 days paused |

### App experience

- **Installation:** an invitation after 1 minute of use, with step-by-step instructions for iPhone and Android, never in the middle of a form.
- **Offline:** a "You are offline" screen; photos and app files are cached.
- An animated splash screen once per session, a prompt to rotate a phone held sideways, and a phone frame on large screens.
- Glassmorphism visuals, animated leaves and a green palette.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| UI | React 19, TypeScript (strict), Tailwind CSS 3 |
| Components | Radix UI (Slot, Label), `class-variance-authority`, `clsx`, `tailwind-merge`, Lucide React |
| Animation | Framer Motion, `tailwindcss-animate` |
| Drag and drop | dnd-kit |
| Dates | date-fns (`pt-BR`) |
| Back end | Supabase: Auth, Postgres with RLS, Storage, `pg_cron`, `pg_net` |
| Push | Web Push with VAPID (`web-push`) and a custom service worker |
| Scanner | `barcode-detector`, Gemini (photo reading), Serper / SerpApi (image search), Open Beauty Facts and SI5 Global (catalogs) |
| Feedback | Sonner |
| Analytics | Vercel Analytics |
| Tests | Vitest |
| Hosting | Vercel |

## Running locally

**Prerequisites:** [Bun](https://bun.sh), Node.js 20+ (required by Vitest) and a Supabase project with the schema applied (see [Database](#database)).

```bash
bun install          # bun.lock is the committed lockfile: keep it up to date when changing dependencies
# create .env.local with the variables from the next section
bun run dev          # http://localhost:3000
```

> On `localhost` the service worker does not cache. To test offline mode or push, use `bun run build && bun run start` or Vercel.

### Testing the camera on a phone

Browsers only allow camera access over `https` or on `localhost`. Options:

- **`bun run dev:https`:** starts the server at `https://<lan-ip>:3000`. The first time, it creates a local CA in `certificates/` (outside Git), limited to local network IPs, and serves the certificate at `http://<ip>:3001/wms-dev-ca.crt` so you can install it once on the phone. Set `DEV_HOST=192.168.x.x` if the detected IP is wrong.
- **https tunnel:** in VS Code, **Ports** tab › **Forward a Port** › `3000`, or `bunx cloudflared tunnel --url http://localhost:3000`. `next.config.mjs` already allows these domains in dev mode. The address is public while the tunnel is open: close it when you are done.

## Environment variables

| Variable | Purpose | Where |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | browser and server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (anon) key | browser and server |
| `SUPABASE_SECRET_KEY` | Secret key (`sb_secret_...`) that bypasses RLS: account deletion, reminders and catalog | server |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | VAPID public key | browser and server |
| `VAPID_PRIVATE_KEY` | VAPID private key | server |
| `VAPID_SUBJECT` | Push sender contact (`mailto:...` or a URL) | server |
| `CRON_SECRET` | Secret sent by `pg_cron` to the reminders route | server |
| `GEMINI_API_KEY` | Google AI Studio: reads the packaging photo and picks the web photo | server |
| `GEMINI_MODEL` | Optional, defaults to `gemini-flash-lite-latest` | server |
| `SI5_TOKEN` | Optional: SI5 Global; without it, only Open Beauty Facts is queried | server |
| `SERPER_API_KEY` | Optional: [Serper](https://serper.dev), web photo search | server |
| `SERPAPI_API_KEY` | Optional: [SerpApi](https://serpapi.com), fallback when Serper fails or runs out | server |

To generate the VAPID keys: `bunx web-push generate-vapid-keys`.

> `.env.local` is ignored by Git. Never put keys in commits or in the documentation. Every new variable must also be configured on Vercel.

## Commands

| Command | Description |
| --- | --- |
| `bun run dev` | Development server |
| `bun run dev:https` | Development server over https on the local network (camera on a phone) |
| `bun run build` | Production build (what Vercel runs) |
| `bun run start` | Runs the production build |
| `bun run lint` | ESLint |
| `bunx tsc --noEmit` | Type checking |
| `bun run test` / `bun run test:watch` | Tests (Vitest), once or in watch mode |

Tests live next to each module (`*.test.ts`) and cover the pure functions in `src/lib`: dates, streaks, procedure status, reminder timing, prices, categories, product duration, authentication, catalog and product recognition. They run with the time zone fixed to `America/Sao_Paulo` (`vitest.config.mts`). Screens and flows should be checked in the browser.

## Architecture

```text
.
├── proxy.ts               # Refreshes the Supabase session in signed-in areas (replaces middleware in Next 16)
├── next.config.mjs        # Security headers, sw.js caching and remote images
├── public/                # sw.js (cache, offline and push), offline.html, icons, QR code
├── scripts/dev-https.mjs  # Local https server for testing the camera on a phone
├── skills/                # Instructions for the coding assistant (commits, checks, cleanup)
├── docs/                  # Additional documentation
├── screenshots/           # Screen images used in the READMEs
├── supabase/migrations/   # Versioned SQL migrations
└── src/
    ├── app/               # Routes (App Router), manifest, robots, sitemap
    │   └── api/           # Account, catalog/scanner and the reminders cron
    ├── components/        # Components by domain, with primitives in ui/
    ├── hooks/             # Screen state and rules
    ├── lib/               # Pure functions: dates, prices, routines, push, Supabase
    ├── providers/         # Authentication, onboarding, installation, home data
    ├── services/          # Supabase queries and mutations, by domain
    └── types/             # Generated database types and domain aliases
```

- **Client-side data access:** pages are client components that use hooks, which call the services. The services use the browser Supabase client, and RLS isolates each person's data.
- **Server only where needed:** the routes in `src/app/api` use the secret key (account deletion, catalog, reminders) or external API keys (Gemini, Serper), and check the caller's session token.
- **Home cache:** `HomeDataProvider` keeps routines and products in memory; mutations that affect them call `clearHomeDataCache()`.
- **Frame on large screens:** the main window loads the app itself in a phone-width iframe (`DesktopShell`).

## Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Home, skin state and routine logging |
| `/auth/login`, `/auth/sign-up` | Public | Sign-in and sign-up |
| `/auth/forgot-password`, `/auth/reset-password` | Public / email link | Password recovery |
| `/auth/callback` | Public | Return from Google sign-in |
| `/auth/confirm` | Email link | Verifies the token from Supabase emails (works in any browser) |
| `/collection/products` | Signed in | Products (`?q=`, `?category=`); `/collection` redirects here |
| `/collection/procedures` | Signed in | Procedures (`?q=`, `?status=upcoming\|done`) |
| `/collection/newProduct` | Signed in | Add a product; accepts data from the scanner (`?barcode=&name=&brand=&category=&image=`, `?photo=1`, `?ai=1`) |
| `/collection/newProcedure` | Signed in | Add a procedure |
| `/collection/scan` | Signed in | Scanner |
| `/routines` | Signed in | Streak, timeline and calendar |
| `/favorites` | Signed in | Favorites |
| `/profile`, `/profile/finished` | Signed in | Profile and finished products |
| `/privacidade`, `/termos` | Public | Privacy Policy and Terms of Use |
| `DELETE /api/account` | Session | Deletes the caller's account |
| `GET /api/catalog/[barcode]` | Session | Looks up the catalog, Open Beauty Facts and SI5, saving the result |
| `POST /api/catalog` | Session | Adds a hand-entered barcode to the catalog |
| `POST /api/catalog/recognize` | Session | Reads the packaging photo with Gemini |
| `POST /api/catalog/web-photo` | Session | Finds and picks the product photo on the web (204 when no photo, 429 when the quota runs out; nothing is stored) |
| `/api/cron/notifications` | `CRON_SECRET` | Computes and sends the reminders |

## Database

Supabase Postgres with RLS on every table: each person can only read and change their own data.

| Table | Contents |
| --- | --- |
| `profiles` | Name, photo, birth date, skin type, concerns, onboarding |
| `products` | Collection: details, status (`closed`, `open`, `paused`), quantity, dates, favorite, barcode |
| `user_routines` | One row per day and period (`diurna`/`noturna`, morning/night), products used (`jsonb`) and notes |
| `finished_products` | Finished products, with rating, duration and whether the user would buy again |
| `procedures` | Procedures, sessions, price and notes |
| `skin_moods` | Skin state, one entry per day |
| `notifications` | Bell notifications |
| `push_subscriptions` | Devices subscribed to push |
| `notification_preferences` | Reminders, times and time zone |
| `push_notification_log` | Reminders already sent (server access only) |
| `product_catalog` | Barcode catalog, with the data source (server access only) |

**Storage:** `avatars/<user_id>/` (profile), `products/<user_id>/` (products) and the catalog bucket, publicly readable and written only by the server.

Schema changes go in `supabase/migrations/` (`YYYYMMDD_description.sql`), without editing migrations that have already been applied, and `src/types/database.types.ts` must be kept in sync. Reminder scheduling is in `20261123_push_reminders_cron_url.sql`: the cron reads `cron_secret` (the same value as `CRON_SECRET`) and `app_url` from the Vault.

## Deployment

Vercel deploys on every push to `main`.

1. Configure all the [environment variables](#environment-variables) on Vercel.
2. In Supabase:
   - apply the migrations and enable `pg_cron` and `pg_net`;
   - store `cron_secret` in the Vault (`app_url` is created by the migration);
   - add `https://<domain>/auth/callback` and `https://<domain>/auth/confirm` to the redirect URLs;
   - enable the Google provider.
3. If the domain changes, update `app_url` in the Vault. Switching Supabase projects only requires updating the variables: `next.config.mjs` reads the host from `NEXT_PUBLIC_SUPABASE_URL`.

## Known limitations

- The scanner depends on free quotas from external services (Gemini, Serper/SerpApi); when they run out, product entry continues without the photo reading or the web photo.

## License

**Source-available** code under [PolyForm Strict 1.0.0](LICENSE): the code may be read and studied, and used only for non-commercial purposes. Distributing it, copying it into another project, modifying it or creating derivative works **is not permitted**.

The app's visual identity belongs to the author and is not covered by the license.
