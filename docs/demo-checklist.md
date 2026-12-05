# Pre-demo checklist

Use this list in the last day before presenting. Tick every box and QuietMap is ready.
The aim: someone who has never seen the app understands it and sees it work in three minutes, without you explaining anything.

## 1. Fix before the demo (found in the repo)

- [ ] **README "Data and limitations" is out of date.** It says there is no GPS or voice guidance, that arrival ratings are not
      stored, and that Arabic/RTL and saved trips were left out. The app now has all of these. Judges who read the README
      will see the contradiction. Update that section and keep the "scores are simulated" note exactly as it is.
- [ ] **There is no live URL.** The repo has CI but no deploy. Deploy a production build (`npm run build`, then upload `dist/`
      to GitHub Pages, Netlify or Vercel) and put the link at the top of the README.
- [ ] **Map tiles come from OpenStreetMap's public server**, which can be slow or blocked on venue Wi-Fi. The app falls back
      to a schematic map automatically. Rehearse once with `?tiles=off` so the fallback doesn't surprise you on stage.

## 2. The demo path works, three times in a row

Run the whole path on the laptop you will present from, **and** on a phone:

- [ ] Welcome → Introduction → pick a mood
- [ ] Explore: choose a destination from the list **and** by tapping a marker
- [ ] Routes: switch the mood chip from **Peaceful to Efficient** and watch the recommendation change
- [ ] Start the journey → **Skip to arrival** → give a leaf rating → Return to map
- [ ] No console errors, no layout jumps, nothing cut off on the phone

Use **Metro → Malaz Zoo** or **Kuwait Roundabout Garden → Malaz Zoo**. Efficient versus Peaceful is the clearest switch.
Avoid **Kuwait Roundabout Garden → Alam El Teb Hospital**, which has only one route.

## 3. Looks right everywhere

- [ ] English and Arabic, on the welcome, explore, routes and arrival screens
- [ ] Light and dark mode on the same screens
- [ ] Calm motion on: nothing animates, and nothing breaks
- [ ] Phone width (about 375 px): bottom buttons reachable, no sideways scroll

## 4. The story

- [ ] **One sentence, said out loud in under 10 seconds:** "Maps pick the fastest route. QuietMap picks the one that feels
      right, and you decide what that means."
- [ ] **The honest part is visible.** The demo note says the scores are simulated. Say it yourself before a judge asks.
- [ ] **A "next steps" slide** for everything that isn't built: real noise and crowd data, more districts, accounts and sync.
      Ideas go here, not into the code.
- [ ] The README opens with a picture or GIF, what the app does, and the live link.

## 5. Backup plan

- [ ] A screen recording of the full demo path (about 2 minutes), saved offline on the laptop
- [ ] `npm run dev` already running locally, in case the live site or the Wi-Fi fails
- [ ] Phone charged, screen auto-lock turned off, Do Not Disturb on

## 6. Repo is tidy

- [ ] `npm run check` passes on `main`, and the CI badge is green
- [ ] Open pull requests are merged or closed
- [ ] No stray files on `main` (local folders such as `reference/` stay ignored)

## 7. Freeze

- [ ] **Stop adding features once this list is green.** Fix only bugs, and rehearse.
- [ ] **Final test:** someone who hasn't seen QuietMap tries it while you say nothing. If they get stuck, fix that spot.
      If they finish and say "oh, that's nice", it's ready.
