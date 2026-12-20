(function (root) {
    const SIZE = 3;

    function sizeOf(board) {
        return Math.round(Math.sqrt(board.length));
    }

    function gapOf(board) {
        return board.length - 1;
    }

    function solved(size = SIZE) {
        return Array.from({length: size * size}, (_, i) => i);
    }

    function isSolved(board) {
        return board.every((piece, pos) => piece === pos);
    }

    function canMove(board, pos) {
        const size = sizeOf(board);
        const gap = board.indexOf(gapOf(board));
        if (pos === gap || pos < 0 || pos >= board.length) return false;
        const rowDiff = Math.abs(Math.floor(pos / size) - Math.floor(gap / size));
        const colDiff = Math.abs(pos % size - gap % size);
        return rowDiff + colDiff === 1;
    }

    function move(board, pos) {
        if (!canMove(board, pos)) return board;
        const next = board.slice();
        const gap = next.indexOf(gapOf(next));
        next[gap] = next[pos];
        next[pos] = gapOf(next);
        return next;
    }

    // Random legal slides from the solved board, never stepping straight back.
    // The step count varies per attempt: on a 2x2 board the no-backtrack walk is
    // a 12-move cycle, so a fixed count could land on solved every time.
    function scramble(random = Math.random, steps = 300, size = SIZE) {
        let board;
        do {
            board = solved(size);
            let previousGap = -1;
            const count = steps + Math.floor(random() * 12);
            for (let i = 0; i < count; i++) {
                const gap = board.indexOf(gapOf(board));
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

    const api = {SIZE, solved, isSolved, canMove, move, scramble};
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.PuzzleBoard = api;
})(this);
