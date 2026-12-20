# Daily Puzzle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A "Puzzel van de dag" page: a dated 3x3 sliding photo puzzle that reveals a gift number when solved.

**Architecture:** Pure board logic in `puzzle/board.js` (works as a browser global and a Node module, tested with `node --test`). `puzzle/script.js` loads `puzzles.json`, picks the day like `gift/script.js`, and renders tiles as divs with CSS background slices of one photo.

**Tech Stack:** Plain HTML/CSS, jQuery 3.6.0 from the CDN (as in `gift/`), Node's built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-20-daily-puzzle-design.md`

## Global Constraints

- Date key format `DD/MM/YYYY`, built exactly like `gift/script.js` (`toLocaleDateString('nl-BE', {day:'2-digit', month:'2-digit', year:'numeric'})`); `?day=` overrides it.
- Copy: no-gift title "Helaas, geen cadeautje vandaag!", image `shame.png` (in `puzzle/`); solved text "Juist, je verdient cadeautje N!".
- Bottom-right piece (index 8) is the missing one; the gap is value `8` in the board array.
- Look matches `gift/` (same gradient, banner, white card).

## Review Focus

- Scramble lands on the solved board by chance: expect it never to start solved (scramble retries).
- Undo after a rescramble: expect nothing to undo (history cleared).
- Tapping a non-adjacent piece or the gap: expect no move, no counter change, no history entry.
- Portrait vs landscape photo: expect the board to keep the photo's aspect ratio, pieces not stretched.
- Photo file missing / JSON typo: expect a visible message instead of a blank card.

---

### Task 1: Board logic

**Files:**
- Create: `puzzle/board.js`
- Test: `puzzle/test/board.test.js`

**Interfaces:**
- Produces (global `PuzzleBoard` in the browser, `module.exports` in Node):
  - `SIZE = 3`, `GAP = 8`
  - `solved(): number[]` → `[0..8]`; `board[pos] = piece`, piece 8 is the gap
  - `isSolved(board: number[]): boolean`
  - `canMove(board, pos: number): boolean` — pos is orthogonally next to the gap
  - `move(board, pos): number[]` — new array with piece at `pos` swapped into the gap; returns the same array unchanged if `!canMove`
  - `scramble(random = Math.random, steps = 300): number[]` — random legal slides from solved, never stepping straight back, retried until not solved

- [ ] **Step 1: Write the failing tests** (`node:test` + `node:assert/strict`)

```js
const B = require('../board.js');
test('solved board', () => { assert.deepEqual(B.solved(), [0,1,2,3,4,5,6,7,8]); assert.ok(B.isSolved(B.solved())); });
test('canMove only next to gap', () => { const b = B.solved(); assert.ok(B.canMove(b,5)); assert.ok(B.canMove(b,7)); assert.ok(!B.canMove(b,4)); assert.ok(!B.canMove(b,8)); assert.ok(!B.canMove(b,6)); });
test('move swaps into gap', () => { assert.deepEqual(B.move(B.solved(),7), [0,1,2,3,4,5,6,8,7]); });
test('illegal move changes nothing', () => { const b = B.solved(); assert.deepEqual(B.move(b,0), b); });
test('no wrap across rows', () => { const b = [0,1,2,8,3,4,5,6,7]; assert.ok(!B.canMove(b,2)); });
test('scramble is a permutation, not solved, gap reachable', () => { for (let i=0;i<50;i++){ const b=B.scramble(); assert.deepEqual([...b].sort(), [0,1,2,3,4,5,6,7,8]); assert.ok(!B.isSolved(b)); } });
test('scramble retries when it lands solved', () => { assert.ok(!B.isSolved(B.scramble(Math.random, 2))); });
test('scramble is solvable (even parity incl. gap distance)', () => { /* inversion count of non-gap pieces + gap manhattan distance from pos 8 is even */ });
```

Fill in the parity test body: for a 3x3 board, a state is reachable from solved iff (inversions among non-gap pieces + taxicab distance of the gap from pos 8) is even.

- [ ] **Step 2: Run `node --test puzzle/test/` — expect FAIL (`Cannot find module '../board.js'`)**

- [ ] **Step 3: Implement `puzzle/board.js`**, wrapped as `(function (root) { ... ; if (typeof module !== 'undefined') module.exports = api; else root.PuzzleBoard = api; })(this);`

- [ ] **Step 4: Run `node --test puzzle/test/` — expect all PASS**

- [ ] **Step 5: Commit** `git add puzzle/board.js puzzle/test && git commit -m "feat(puzzle): sliding board logic"`

### Task 2: Page, data and main-page tile

**Files:**
- Create: `puzzle/index.html`, `puzzle/script.js`, `puzzle/style.css`, `puzzle/puzzles.json`, `puzzle/photos/` (one sample photo)
- Modify: `index.html` (add tile after "Kaartjes": href `puzzle/`, use an `<img>` like the others — a hand-drawn `puzzle/puzzle.svg` icon (3x3 grid, one square missing), also the banner icon and favicon)

**Interfaces:**
- Consumes: `PuzzleBoard` from Task 1 (loaded via `<script src="board.js">` before `script.js`).
- `puzzles.json`: `{ "DD/MM/YYYY": { "photo": "file.jpg", "giftNumber": 3 } }`; photo path is `photos/<photo>`.

- [ ] **Step 1: Build `index.html`** mirroring `gift/index.html` (banner title "Puzzel van de dag"), card containing `#board`, `#moves`, `#undoBtn` ("Ongedaan maken"), `#shuffleBtn` ("Opnieuw schudden").

- [ ] **Step 2: Implement `script.js`**
  - Day lookup identical to `gift/script.js`; no entry → `showNoGift()` (same copy, `shame.png`).
  - Preload the image; on error show "Foto niet gevonden: <name>" in the card.
  - Set `#board` `aspect-ratio` to `naturalWidth / naturalHeight`, width `min(100%, 420px)`.
  - State: `board`, `history` (array of previous boards), `moves`.
  - Render 9 absolutely positioned cells (each 1/3 of board width/height); piece `p` gets `background-image` = photo, `background-size: 300% 300%`, `background-position: (p%3)*50% (floor(p/3))*50%`; gap rendered empty. Position via `left/top` with a CSS transition so slides animate.
  - Click a piece: if `canMove`, push current board to history, `move`, `moves++`, render; if `isSolved` → `win()`.
  - Undo: pop history into board, `moves--`; disable button when history empty.
  - Rescramble: `scramble()`, clear history, moves = 0.
  - `win()`: fill the gap with piece 8 (fade in), hide buttons, after ~800 ms append "Juist, je verdient cadeautje N!".

- [ ] **Step 3: `style.css`**: copy gift's base (body gradient, `.app`, `.banner`, `.card`, `.answer-message`) and add board/cell/button styles; cells have a thin white gap (`box-shadow: inset 0 0 0 1px #fff`).

- [ ] **Step 4: Add sample entry** for today's date plus one more date in `puzzles.json`, and a sample photo in `photos/` (generated colourful test image with numbered regions, so a solved board is easy to see; the owner replaces it).

- [ ] **Step 5: Verify in a browser** (`python -m http.server` in repo root): main tile links to the page; today shows a scrambled board; tapping adjacent pieces slides them, non-adjacent does nothing; undo walks back and greys out at start; rescramble resets counter; solving shows full photo then the gift text; `?day=01/01/1999` shows the no-gift screen; a portrait photo keeps its ratio.

- [ ] **Step 6: Commit** `git add puzzle index.html && git commit -m "feat(puzzle): daily sliding photo puzzle page"`
