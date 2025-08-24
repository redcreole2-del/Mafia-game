# The Rise of a Mafia Boss — 2D Safari Game (Skeleton)

A lightweight, touch-first **HTML5 Phaser 3** skeleton tailored for **iPhone 12 on Safari**. 
It includes: free-roam city, on-screen controls, management screen (rackets & crew), weekly economy tick, promotions (Associate → Soldier → Capo → Acting Underboss → De Facto Boss), save/load via `localStorage`, and a pause menu.

> This is a *starter* you can extend into a ~10-hour cinematic management RPG.

---

## How to Run (on iPhone Safari)

1. Host the folder on any static host (e.g., GitHub Pages, Netlify, Vercel, or a local computer).
2. Open `index.html` in Safari on your iPhone 12.
3. (Optional) Add to Home Screen for full-screen web app feel.
4. The game auto-saves; use Pause → Save to force-save.

> Tip: For quick local testing on a computer, run a simple server: `python3 -m http.server` in the folder and browse to `http://localhost:8000`.

---

## Controls (touch-friendly)

- **Stick (left circle):** Move.
- **A button:** Interact / Confirm / Collect.
- **B button:** Back / Open Management (from City).
- **Pause button (top-right):** Pause menu (Resume, Next Week tick, Save, Reset).

---

## Game Loop (at a glance)

1. **City (free roam)** — walk around; random encounters (A to interact).
2. **Management (press B)** — assign soldiers to guard rackets, collect earnings.
3. **Pause → Next Week** — advance time, collect weekly income, handle heat/rep changes.
4. **Promotion** — your rank upgrades as reputation grows + year gates toward 2011.
5. **Endgame** — by 2011 with high reputation, you become **De Facto Boss**.

---

## Systems Implemented

- **Economy:** Each racket has base income; weekly income scales with **turf control**.
- **Family:** Boss, Underboss, Consigliere, 2 Capos (you + rival), 10 soldiers (easily expand to 20).
- **Assignments:** From Management, press **A** on *Rackets* to switch to *Crew*, then **A** on a soldier to assign/unassign as guard.
- **Collections:** Double-tap **A** on a Racket to instant-collect a bonus (adds heat).
- **Progression:** Reputation → Rank ups; Heat decays weekly; Random events (rep/heat).
- **Saving:** Auto on important actions; manual Save in Pause menu.
- **Mobile UX:** On-screen buttons; no keyboard required; no heavy assets.

---

## Expanding to “Masterpiece” Scope

### 1) Family Tree (to 1 Boss, 1 Underboss, 1 Consigliere, 2 Capos, 20 Soldiers)
- In `game.js` → `Save.newGame().family.soldiers` set array length to 20 and add more names.
- Add UI tabs in **Management** to switch between **Rackets / Crew / Hierarchy** views.

### 2) Rackets & Territories
- Add more rackets in `Save.data.rackets` with `turf` in `['North STL','South STL','Granite City','East Side']`.
- Give each racket a **risk** and **front** bonus (e.g., restaurant gives steady income, gambling high risk/high reward).

### 3) Missions & Cutscenes
- Create a `Cutscene` scene to show dialogue, choices (increase/decrease loyalty, rep, heat).
- Create a `Mission` scene for simple stealth/fight sequences. Use basic shapes to keep it Safari-friendly.

### 4) Prison Arc (2010)
- Trigger by heat threshold + story flag. Replace City with `Prison` scene for X weeks. Manage protection and contraband, affecting loyalty and post-prison position.

### 5) FBI Heat & Wiretaps
- Add `heat` thresholds that trigger raids or **sit-downs**. Fail a sit-down → turf loss. Handle via random events and dialogue choices.

### 6) Oath Ceremony
- When promoted to **Soldier**, run a ritual cutscene and permanently set `flags.oathTaken = true`.

### 7) Real Economy Flavor
- Add **supply/demand** modifiers per turf that shift weekly (bars up in summer, etc.).
- Tie **East Side trucking** to smuggling bonuses.

### 8) Balancing (10-hour Target)
- Make promotions slower (increase rep thresholds).
- Gate certain promotions behind story events (sit-down outcomes, prison arc completion).
- Expand map sectors and unlock rackets over time.

---

## Designer Cheats (for testing)

Open the browser console and run:
```js
localStorage.setItem('mafia_safari_save_v1', JSON.stringify(Save.data)); // force-save current state
```
Or in code, tweak thresholds inside `tickWeek()`.

---

## File Map

- `index.html` — Page shell, buttons, loads Phaser from CDN.
- `game.js` — All gameplay code & scenes (Boot, Menu, City, Management, Pause).
- `sw.js` — Minimal service worker for caching (optional).
- `README.md` — This guide.

---

## Known iPhone Safari Tips

- Avoid auto-playing audio until a user taps.
- Keep draw calls light (we use simple shapes/Text).
- Prefer `localStorage` over IndexedDB for quick saves.
- Use RESIZE scale mode for all screen sizes.

Enjoy building! Ship it, then iterate scene-by-scene.
