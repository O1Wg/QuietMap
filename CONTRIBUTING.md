# Contributing to QuietMap

Thanks for helping. A few things keep changes easy to review.

## Set up

```bash
npm ci
npm run dev        # http://localhost:5173
```

## Before you open a pull request

```bash
npm run check      # typecheck, unit tests and a production build
```

CI runs the same three steps on every pull request.

## Guidelines

- **One change per pull request**, with a short description of what changed and how you checked it.
- **Text goes through `tr()`** and needs both an English and an Arabic message in `src/i18n/messages.ts`. A test fails
  if a key is missing from one language or a `{placeholder}` differs.
- **Use logical CSS** (`ms-`, `me-`, `ps-`, `pe-`, `text-start`, `rtl:` variants), not left/right, so Arabic layouts
  mirror correctly.
- **Colours come from the theme tokens** in `src/styles/index.css` so dark mode keeps working.
- **Anything stored on the device** uses a `quietmap.<name>.v1` key, is wrapped in try/catch (storage can be blocked)
  and must be removed by the "Erase everything" button, which clears every `quietmap.` key.
- **Scores are simulated.** Keep the demo notes honest; do not present them as real measurements.
