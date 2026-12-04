# PayPeek

Free single-page estimator for X (Twitter) creator payouts. Built by Dark Coder ([@dark_coderz](https://x.com/dark_coderz)).

## Structure

```
paypeek/
├── index.html        page markup
├── css/
│   └── style.css     all styles (light + dark theme)
├── js/
│   ├── utils.js      shared helpers (storage, money format, form values)
│   ├── calc.js       payout maths + UI updates
│   ├── share.js      share-image generation (canvas) + share/download
│   └── live.js       live "here now" counter
├── .gitignore
└── README.md
```

## Run locally

No build step. Open `index.html` in a browser, or:

```
npx serve .
```

## Deploy

Drag the folder to Vercel, Netlify or GitHub Pages.

## How the estimate works

Rate = payout (USD) ÷ impressions (in K). Default rate range: 0.8 (min), 1.2 (avg), 1.9 (max) per 1,000 verified impressions.
Change the constants `RATE_MIN / RATE_AVG / RATE_MAX` in `js/calc.js` and the slider limits in `index.html` to adjust.

## Live counter

`js/live.js` works inside claude.ai only. For your own domain, add Supabase Realtime presence or Firebase and update `setLive()`.
