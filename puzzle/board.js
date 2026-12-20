(function (root) {
    const SIZE = 3;
    const GAP = SIZE * SIZE - 1;

    function solved() {
        return Array.from({length: SIZE * SIZE}, (_, i) => i);
    }

    function isSolved(board) {
        return board.every((piece, pos) => piece === pos);
    }

    function canMove(board, pos) {
        const gap = board.indexOf(GAP);
        if (pos === gap || pos < 0 || pos >= board.length) return false;
        const rowDiff = Math.abs(Math.floor(pos / SIZE) - Math.floor(gap / SIZE));
        const colDiff = Math.abs(pos % SIZE - gap % SIZE);
        return rowDiff + colDiff === 1;
    }

    function move(board, pos) {
        if (!canMove(board, pos)) return board;
        const next = board.slice();
        const gap = next.indexOf(GAP);
        next[gap] = next[pos];
        next[pos] = GAP;
        return next;
    }

    function scramble(random = Math.random, steps = 300) {
        let board;
        do {
            board = solved();
            let previousGap = -1;
            for (let i = 0; i < steps; i++) {
                const gap = board.indexOf(GAP);
                const options = board
                    .map((_, pos) => pos)
                    .filter(pos => pos !== previousGap && canMove(board, pos));
                const pick = options[Math.floor(random() * options.length)];
                board = move(board, pick);
                previousGap = gap;
            }
        } while (isSolved(board));
        return board;
    }

    const api = {SIZE, GAP, solved, isSolved, canMove, move, scramble};
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.PuzzleBoard = api;
})(this);
