<p align="center">
  <img src="docs/assets/banner.svg" alt="Flo Studios" width="100%">
</p>

<p align="center">
  <img alt="React: 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white">
  <img alt="build: Vite" src="https://img.shields.io/badge/build-Vite-646CFF?logo=vite&logoColor=white">
  <img alt="database: Supabase" src="https://img.shields.io/badge/database-Supabase-3FCF8E?logo=supabase&logoColor=white">
  <img alt="3D: Three.js" src="https://img.shields.io/badge/3D-Three.js-000000?logo=threedotjs&logoColor=white">
  <img alt="hosting: Vercel" src="https://img.shields.io/badge/hosting-Vercel-000000?logo=vercel&logoColor=white">
</p>

<p align="center"><b>The marketing site for flostudio.co</b><br>
<i>Case studies, services, articles, careers and enquiry forms, with a static HTML page for every route.</i></p>

<p align="center">
  <a href="https://www.flostudio.co"><b>flostudio.co</b></a> |
  <a href="#quickstart"><b>Quickstart</b></a> |
  <a href="#where-things-are"><b>Where things are</b></a> |
  <a href="#supabase-setup"><b>Supabase setup</b></a>
</p>

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%"></p>

## Preview

<p align="center"><img src="docs/assets/screenshot.png" alt="The live work page" width="90%"></p>

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%"></p>

## How it fits together

<p align="center"><img src="docs/assets/flow.svg" alt="Animated diagram of how Flo Studios works" width="100%"></p>

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%"></p>

## Quickstart

You need Node.js 22 or newer.

```bash
git clone https://github.com/patelhashilkumar/flo-studios.git
cd flo-studios
npm install
cp .env.example .env   # then fill in the two Supabase values
npm run dev
```

Open **http://localhost:5173**. Without the Supabase values the site still runs, but forms only save to your own browser.

| Command | What it does |
|---|---|
| `npm run dev` | Local development server |
| `npm run build` | Production build, then a static HTML page for every route |
| `npm run lint` | Code style and common mistakes |
| `npm test` | Fast checks of logic, content and configuration |
| `npm run test:browser` | Opens the built site in Chrome and uses it like a visitor, with a fake database |
| `npm run indexnow` | Tells search engines about updated pages |

GitHub runs the checks on every push (`.github/workflows/checks.yml`).

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%"></p>

## Where things are

| Path | Contents |
|---|---|
| `src/pages` | One file per page. `src/pages/admin` holds the parts of the admin page |
| `src/components` | Sections and shared pieces |
| `src/data` | Case studies, articles, services, jobs, search titles (`seo.js`) |
| `src/services` | Everything that talks to Supabase |
| `src/journeyScene.js` | The 3D scene in the Journey section |
| `scripts/prerender.mjs` | Writes the static HTML that search engines read |
| `supabase` | Database schema, migrations and the email alert function |

<details>
<summary><b>Adding a page, article or image</b></summary>

* **A project page:** add its content to `src/data/caseStudiesData.js`, build the page in `src/pages/projects` (shared pieces are in `kit.jsx`), then list it in `WORLDS` in `src/pages/ProjectCaseStudy.jsx` and `PROJECT_PAGES` in `scripts/prerender.mjs`.
* **A page:** add the route in `src/App.jsx`, its title in `src/data/seo.js`, an entry in `scripts/prerender.mjs`, and a line in `public/sitemap.xml`. A test fails if a route would return a 404 on Vercel.
* **An article:** add it to `src/data/blogSummaries.js` and `src/data/blogsData.js`, with its real `published` date.
* **An image:** use WebP, keep it in `public`, and only use images we own.

</details>

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%"></p>

## Going live

Vercel deploys `main`. Other branches get a private preview link. Set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` in the Vercel project settings. For visitor numbers, turn on **Analytics** in Vercel.

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%"></p>

## Supabase setup

**New project:** run `supabase/schema.sql` in the SQL editor, then every file in `supabase/migrations` in date order.

**Existing project:** run only the migrations you have not run yet. After `20261222000000_tighten_admin_and_limit_spam.sql`, sign out of `/admin` and back in.

Only `hashilisbest@gmail.com` can open `/admin`. To change that, update the address in `STUDIO_ADMIN_EMAIL` (`src/services/supabaseService.js`) and in the database function `is_studio_admin()`, then set `{"role": "studio_admin"}` in that account's `app_metadata`. Passwords are managed in Supabase under **Authentication → Users** and never belong in this code, which is public.

<details>
<summary><b>Email alerts for new enquiries</b></summary>

1. Create a [Resend](https://resend.com) account, verify a sending domain and create an API key.
2. In Supabase, open **Edge Functions**, create `notify-enquiry`, and paste in `supabase/functions/notify-enquiry/index.ts`. Turn off JWT verification for it, because it checks its own secret.
3. Add these secrets to the function:

   | Secret | Value |
   |---|---|
   | `RESEND_API_KEY` | The key from step 1 |
   | `NOTIFY_FROM` | An address on the verified domain, such as `Flo Studios <hello@flostudio.co>` |
   | `NOTIFY_TO` | Who gets the alerts, separated by commas |
   | `WEBHOOK_SECRET` | Any long random text |

4. Open **Database → Webhooks** and add one for inserts on `contact_inquiries` and one for `job_applications`. Point both at the function and add the header `x-webhook-secret` with the same random text.
5. Send a test message from the Contact page.

</details>
