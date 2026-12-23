# Kindra on Netlify

This repository holds the Kindra website and the Kindra app demo, ready to host on Netlify from GitHub.

- `yoursite.com/` is the marketing website. Its demo and sign-up form are for show for now: pressing send shows the thank-you message but nothing is sent or stored
- `yoursite.com/app/` is the Kindra app. The website's Sign in buttons open it

## What the demo does

The app was built to run inside Claude, which supplies AI, storage, voice and connectors. On Netlify, `src/app/kindra-runtime.js` supplies those features instead:

| Feature | In this demo |
|---|---|
| Data | Kept in each visitor's own browser, starting from the sample workspace. Nobody sees anyone else's changes, and clearing browser data resets it |
| AI buttons | Work, but return the same sample answer every time. A small box says "AI is disconnected in this demo" |
| Scheduled agents | Stay quiet, so the review queue isn't filled with sample text |
| Read aloud and dictation | Use the browser's own speech features (best in Chrome, Edge and Safari) |
| Downloads | Work |
| Gmail, Outlook and calendar | Not connected. The app explains this where it matters |
| Sign in | Click-through, as in the preview. No passwords |

## Put it online

### 1. Create the GitHub repository

On github.com, create a new **private** repository called `kindra`, with no README. Then, in a terminal, from this folder:

```bash
git init
git add .
git commit -m "Kindra website and app demo"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/kindra.git
git push -u origin main
```

### 2. Connect it to Netlify

1. In Netlify, choose **Add new site**, then **Import an existing project**, then **GitHub**.
2. Pick the `kindra` repository.
3. Netlify reads `netlify.toml`, so the settings fill themselves in: build command `npm run build`, publish directory `dist`. Leave them as they are.
4. Choose **Deploy**. The first build takes about a minute.

### 3. Add your domain (optional)

In **Domain management**, choose **Add a domain** and follow the steps. Netlify sets up HTTPS for you.

## Making changes

Every push to `main` redeploys the site.

- Website: `src/site/index.html`
- App: the parts in `src/app/parts/` (styles in the `q*.html` files, features in the `p*.js` files). The build joins them into one page, in the order listed in `scripts/build.mjs`
- Demo behaviour (sample AI answers, the disconnected notice): `src/app/kindra-runtime.js`

To try it on your own machine first:

```bash
npm install
npm start
```

Then open http://localhost:8888 and http://localhost:8888/app/.

## Turning it into the real thing

When you're ready to move beyond the demo, these are the pieces to add, in this order:

1. **Shared data and real sign-in.** A Supabase project, with a table for Kindra's records and Supabase Auth (email, Microsoft and Google). The runtime's `db` call then reads and writes Supabase instead of the browser, so a whole team shares one workspace.
2. **Real AI.** A Netlify Function that calls the Claude API with your API key, kept in Netlify's environment variables. Set `KINDRA_AI_ENDPOINT` in `kindra-runtime.js` to that function and every AI button gives real answers.
3. **Email and calendar.** Microsoft and Google sign-in apps so Kindra can read inboxes and calendars and create drafts.
4. **Sign-ups.** Switch the website form on (Netlify Forms is the quickest route) so demo requests reach your inbox.
5. **Billing.** Stripe subscriptions to match the Free, Premium and Premium AI plans.
