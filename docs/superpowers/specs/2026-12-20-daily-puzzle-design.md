# Puzzel van de dag: design

## Intent
A second daily game next to "Cadeau van de dag", working the same way: some days have a puzzle, solving it reveals which gift to open. The puzzle is a 3x3 sliding photo puzzle.

## Goals
- Main page gets a "Puzzel van de dag" tile linking to `puzzle/`.
- `puzzle/puzzles.json` keyed on date (`DD/MM/YYYY`, same as gift), e.g. `"01/01/2026": { "photo": "beach.jpg", "giftNumber": 3 }`. Photos live in `puzzle/photos/`.
- `?day=DD/MM/YYYY` forces a day, same as gift.
- No entry for the day: "Helaas, geen cadeautje vandaag!" with the puzzle's own shame picture (`puzzle/shame.png`, supplied by the owner).
- Photo is cut into 3x3 in the browser (CSS background positions); the owner only drops photos in. The board keeps the photo's proportions and fits a phone screen.
- Bottom-right piece is left out; the other 8 are scrambled by a few hundred random legal slides from solved, so every board is solvable and never starts solved.
- Tap a piece next to the gap to slide it in. Move counter under the board.
- **Undo** button: steps back one move, repeatable back to the scrambled start; disabled when there is nothing to undo.
- **Rescramble** button: new random scramble, resets moves and undo history.
- Solved: the missing piece fades in, full photo shows, then "Juist, je verdient cadeautje N!" under it. Buttons go away.

## Non-goals
No drag gestures, no timer, no difficulty levels, no saved progress across reloads.

## Approaches
1. **CSS background slices of one photo (picked):** nothing to prepare per photo; just add the file and a JSON line.
2. Pre-cut 9 image files per photo with a script: more upload work for the owner, no benefit.
3. Canvas-drawn board: more code than CSS for the same result.

## Builder's calls
Same jQuery + plain files stack and look as `gift/`. Puzzle logic (scramble, legal move, undo, solved check) in a small pure module so it can be tested with Node.
