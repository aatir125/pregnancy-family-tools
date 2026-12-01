# Pregnancy & Family Tools

Free, static pregnancy and family planning tools for a US audience. Six tools, no sign-up, no tracking — everything runs in the visitor's browser.

**Live site (once deployed):** https://aatir125.github.io/pregnancy-family-tools/

## Tools

| Page | What it does |
|---|---|
| `due-date-calculator.html` | Estimated due date from LMP (+280 days), conception date (+266 days) or day-5 IVF embryo transfer (+261 days); shows current week and trimester |
| `ovulation-calculator.html` | Ovulation day (LMP + cycle length − 14) and fertile window (5 days before ovulation through 1 day after), with a calendar for the next 3 cycles |
| `pregnancy-week-tracker.html` | Weeks pregnant, trimester and baby size by week (standard fruit/vegetable comparisons, labelled as approximate averages), from LMP or due date |
| `conception-calculator.html` | Most likely conception date and ±3-day window from a due date or birth date (due date − 266 days) |
| `baby-name-generator.html` | Name generator by gender, origin, style and popularity, plus SSA top baby names — 2025 top 10 (released 8 May 2026) and 2024 ranks 11–20 |
| `diaper-calculator.html` | Diaper count and cost by age, from birth to age 3, at a user-entered price per diaper, using stated average changes per day |

## Sources & formulas

- Due-date math: Naegele's rule (LMP + 280 days) and the standard 266-day (conception) / 261-day (day-5 IVF transfer) equivalents, as used by the American College of Obstetricians and Gynecologists (ACOG).
- Ovulation: ovulation 14 days before the next expected period; fertile window from sperm surviving up to 5 days and the egg living about 24 hours.
- Baby size comparisons: standard fruit/vegetable comparisons used by BabyCenter / What to Expect, labelled approximate averages.
- Baby names: US Social Security Administration — 2025 top 10 (press release 8 May 2026) and 2024 top 20 (press release 9 May 2025). Birth counts shown for the 2025 top 10.
- Diaper averages: newborn 10–12/day, 1–3 months 8–10/day, 3–6 months 6–8/day, 6–12 months 5–7/day, 12–24 months 4–6/day, 2–3 years 3–5/day — the averages commonly cited by diaper makers and parenting guides.

Every page carries the disclaimer: "Estimates only — not a contraceptive method and not medical advice. See a clinician for personal guidance."

## Files

- `index.html` — home page with a card for each tool
- `styles.css` — shared stylesheet (system fonts, responsive, mobile-friendly)
- `tools.js` — shared date/name math as pure functions (UMD export, so Node can `require` it)
- `test.js` — Node tests for the core date math (not shipped in the site ZIP)
- `sitemap.xml` — all pages under the base URL
- one HTML page per tool (see table above)

## Tests

```bash
node test.js   # 23 tests, all must pass
```

## How to deploy to GitHub Pages

1. Create a **public** GitHub repository named `pregnancy-family-tools` under the `aatir125` account.
2. Upload the contents of this folder (except `test.js`) to the repo, or push with git:
   ```bash
   git init
   git add .
   git commit -m "Pregnancy & family tools"
   git branch -M main
   git remote add origin https://github.com/aatir125/pregnancy-family-tools.git
   git push -u origin main
   ```
3. In the repo, go to **Settings → Pages**, set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. The site goes live at https://aatir125.github.io/pregnancy-family-tools/ (usually within a few minutes).
5. Optionally submit `sitemap.xml` in Google Search Console after the site is live.
