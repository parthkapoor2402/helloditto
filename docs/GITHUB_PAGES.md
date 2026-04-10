# Deploy on GitHub Pages

## Compatibility (this repo)

| Check | Status |
|--------|--------|
| `index.html` at repository root | Yes |
| App assets use relative paths (`./styles/`, `./js/`) | Yes — works under `/<repo>/` on `github.io` |
| No Node server required | Yes — static HTML/CSS/JS |
| External assets | Chart.js, Google Fonts, Fontshare, Gemini API — all **HTTPS** (no mixed content) |

The SVG `xmlns` inside a **data URL** in CSS is not a network request and does not trigger mixed-content warnings.

## Enable GitHub Pages

1. Push this repository to GitHub (branch **`main`**).
2. Open the repo on GitHub → **Settings** → **Pages** (left sidebar).
3. Under **Build and deployment** → **Source**, choose **Deploy from a branch**.
4. **Branch:** `main`, folder **`/ (root)`** → **Save**.
5. Wait about **1–2 minutes**. Refresh the Pages section; when the site is ready, GitHub shows the public URL.

**Project site URL pattern:**

`https://<github-username>.github.io/<repository-name>/`

For this project (owner `parthkapoor2402`, repo `ditto_pulse_dashboard`):

**https://parthkapoor2402.github.io/ditto_pulse_dashboard/**

If you rename the repository, the path segment after `github.io/` changes to match the new name.

## After deployment

1. Open the live URL in a browser.
2. Confirm KPIs, forecast, budget, campaigns, GEO charts, and theme toggle work.
3. **AI Insights:** The page is served over HTTPS; calls to the Gemini API stay HTTPS. Paste your API key and generate (subject to Google quotas).

## Optional README update commit

After you confirm the site is live, if you only change the demo link in `README.md`:

```bash
git add README.md
git commit -m "docs: add live demo link"
git push
```

(If the live URL is already in `README.md` from the initial setup, this step is optional.)

---

## Commit message template (future updates)

Use **Conventional Commits**-style messages:

**Format:** `type(scope): description`

**Types**

| Type | Use for |
|------|---------|
| `feat` | New user-facing feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, CSS polish (no logic change) |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `test` | Adding or updating tests |

**Examples**

- `fix(charts): resolve dark mode color issue on forecast chart`
- `feat(gemini): add retry on rate limit`
- `docs(readme): clarify local dev server port`
- `test(integration): assert budget totals match campaigns`
- `style(kpi): align card spacing on mobile`

**Optional scope:** short area in parentheses (`charts`, `gemini`, `campaigns`, `readme`, etc.).
