# QuietMap: repo ID, workflow and honest suggestions

One page to read before touching the project. Part 1 is the ID card, part 2 is how work moves, part 3 is what I
would change, and part 4 is why the brand feels like "AI slop" to you and what to do about it.

---

## 1. Repo ID card

| | |
|---|---|
| **Name** | QuietMap (working name, see part 4) |
| **One line** | A walking map that picks the route that feels right, not only the fastest one. |
| **Tagline today** | "Find your own pace." |
| **Status** | Three-day hackathon MVP. A demo, not a product. |
| **Place** | Al Malaz, Riyadh. Five fixed places. |
| **Real** | Street map (OpenStreetMap), the routing maths, the route comparison. |
| **Faked** | Noise, crowd and greenery levels. The "walk" is an animation, not GPS. |
| **The one claim that matters** | A calmer route exists and is only a few minutes longer. Example: 38 min and 83% main roads becomes 42 min and 37% main roads. |
| **The weak point** | Nobody has shown the calm route is actually calmer. The core claim is still unproven. |
| **Users tested with** | None yet. |
| **Stack** | React, TypeScript, Vite, Tailwind, Leaflet. No backend, no accounts. |
| **Owner** | Ahmed (O1Wg) |
| **Where things live** | App in `src/`, brand art in `docs/brand/`, plain-text brief in `docs/QuietMap-project-brief.txt`, algorithm experiment in `route-lab/`. |

---

## 2. Workflow

There are two loops. Keep them separate, because mixing them is how a project ends up with lots of code and no
direction.

### Loop A: thinking (ideas, MVP, PRD, brand). Mostly outside the repo

```
Raw idea  ->  Problem + user  ->  MVP scope  ->  PRD  ->  Brand  ->  Test with real people  ->  back to the top
   ^                                                                                              |
   +----------------------------------------------------------------------------------------------+
```

1. Take `docs/chatgpt-brainstorm-pack.txt` and paste it into ChatGPT (or any assistant).
2. Work through its questions in order. One stage per conversation message, never all at once.
3. Write the decisions you actually keep in a short file (`docs/decisions.md`, one line each, dated). Ideas you
   do not decide on do not go in the repo.
4. Only when a stage is decided, move to the next one.

### Loop B: building (code). Inside the repo

```
Pick one decision from Loop A  ->  new branch  ->  build it small  ->  check it in the browser  ->  pull request  ->  merge to main
```

Rules already agreed and worth keeping:

- **Every change gets its own new branch.** Never work directly on `main`. Branch names: `feat/...`, `docs/...`,
  `fix/...`.
- **One branch, one idea, one pull request.** If a branch grows a second idea, split it.
- **Look at it before merging.** Run `npm run dev` and click through the flow. Types passing is not the same as it
  working.
- **Refresh the pictures when the app changes.** `node scripts/capture-screenshots.mjs` and
  `node scripts/build-readme-art.mjs`.
- **Keep the README honest.** If something is simulated, it says so.

### Where Claude and ChatGPT each fit

| Use ChatGPT (or similar) for | Use Claude Code for |
|---|---|
| Opinions, alternatives, "what would a skeptic say", naming, PRD drafts, brand directions | Reading the code, building a decided feature, fixing bugs, regenerating docs and pictures |
| Anything where you want many ideas and no code | Anything where the answer must be correct in this repo |

---

## 3. Suggestions (in the order I would do them)

**Prove the claim before polishing anything.**
1. **Walk one route twice and measure it.** Pick the Metro to Zoo pair. Walk the fastest and the peaceful route with a
   free decibel-meter app on your phone, note how many people you pass, take photos of the street. Even one
   afternoon of real numbers turns "simulated" into "here is the first evidence". This is the single most
   convincing thing you can add, and it needs no code.
2. **Ask five people to try it.** Watch them use it without helping. Write down where they hesitate.

**Cut and sharpen.**
3. **Reduce four moods to two.** Peaceful, Solitude and Scenic agree on most trips (your own data says so), so
   three moods look like one. "Calm" and "Fast" is honest. Add a third only when the data can actually tell them apart.
4. **Choose one person to build for.** The brief lists everyone. Pick one: someone sensitive to noise, someone who
   walks in Riyadh's heat, someone walking to a hospital appointment. The product, the words and the demo all get
   sharper once it is one person.
5. **Make the first screen the answer.** Today you go through welcome, intro and mood before you see a route. For a
   demo, open on a map with one trip already showing "42 min, 46% fewer main-road minutes" and let people tap in.

**Riyadh-specific ideas worth testing (not in the app yet).**
6. **Shade and heat.** In Riyadh the real reason to avoid the fastest route is often sun, not noise. This may be
   a stronger story than "quiet".
7. **Time of day.** Evening after sunset, Friday prayer, school pick-up all change which street is calm.
8. **Arabic first.** Right-to-left and Arabic street names are not a "later" feature for a Riyadh product. They are
   part of the identity.

**Cheap ways to get real data.**
9. A "was this calm?" rating already exists and is thrown away. Save it, even just locally, and you have the start
   of real data.
10. A "report a calm spot" pin from users.

**Cut or leave alone for now.** Voice guidance, accounts, social sharing, other cities.

---

## 4. Why it feels like AI slop (honest read)

The idea is good. The feeling you have is also fair, and here is where I think it comes from.

**The look is the default look of every AI-made wellness app.** Sage green, warm ivory, a serif heading, a leaf,
soft hills, the word "calm". If you ask any AI to design a "peaceful" app you get exactly this, so it reads as
generic even though your idea is not.

**The brand describes a feeling, not a place.** "Find your own pace" could be a meditation app, a running app or a
mattress. Nothing in the identity says walking, streets, noise or Riyadh. Your real insight (the fast route runs
along the loudest road) never shows up in the brand.

**The name is a description.** "QuietMap" says what it does and that is all. Many things could be called that, and it
is hard to own.

**Some wording is borrowed.** Lines like "Comfort comes first" and "Take your time" are safe and pleasant, which is
the problem: nobody would argue with them, so nobody remembers them.

**What I would try instead (as directions for you to test, not decisions):**

- **Start from the city, not the feeling.** Riyadh has a strong visual world already: sand and stone, Najdi
  geometric patterns, street signs, heat and shade, the blue of metro lines. A brand built from that cannot be
  mistaken for a wellness template.
- **Start from the problem, not the cure.** The most memorable thing you have is the fact: "the fastest walk is 83% main
  road". A brand that is a little blunt about noise (a decibel line, a loud-to-quiet gradient) is more distinctive
  than a leaf.
- **Show the product, not an illustration of calm.** The real street map with the two routes is more striking
  than any hill with pine trees.
- **Replace the leaf and the five-leaf rating** with something tied to walking or sound (a footprint, a sound
  wave that flattens, a "quiet level" meter).
- **Name:** generate 30 names with ChatGPT in three families (Arabic words, street and walking words, sound words),
  then say each out loud and check that the name and domain are free. Do not rename until the user and the promise are chosen.
- **Rewrite the voice** with one rule: say something specific. "38 minutes, 83% on main roads. Or 42, and 37%."
  beats "Comfort comes first."

If you do all of this and it still feels off, that is information too: the next step is showing three brand
directions to five people and asking which one they would trust to guide them through their own neighbourhood.

---

## 5. About Figma

I did not make a Figma file. The Figma connection in this session needs you to sign in first, and a mood board is
more useful after the ChatGPT brand step, when you know which direction you are choosing. When you have a direction,
say so and I will build the board (colours, type, logo options, a few screens) in Figma.
