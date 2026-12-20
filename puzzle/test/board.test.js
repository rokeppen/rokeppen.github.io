const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../board.js');

function isReachable(board) {
    const pieces = board.filter(p => p !== B.GAP);
    let inversions = 0;
    for (let i = 0; i < pieces.length; i++)
        for (let j = i + 1; j < pieces.length; j++)
            if (pieces[i] > pieces[j]) inversions++;
    const gap = board.indexOf(B.GAP);
    const distance = Math.abs(Math.floor(gap / 3) - 2) + Math.abs(gap % 3 - 2);
    return (inversions + distance) % 2 === 0;
}

test('solved board', () => {
    assert.deepEqual(B.solved(), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
    assert.ok(B.isSolved(B.solved()));
});

test('canMove only next to gap', () => {
    const b = B.solved();
    assert.ok(B.canMove(b, 5));
    assert.ok(B.canMove(b, 7));
    assert.ok(!B.canMove(b, 4));
    assert.ok(!B.canMove(b, 8));
    assert.ok(!B.canMove(b, 6));
});

test('move swaps into gap', () => {
    assert.deepEqual(B.move(B.solved(), 7), [0, 1, 2, 3, 4, 5, 6, 8, 7]);
});

test('move does not mutate its input', () => {
    const b = B.solved();
    B.move(b, 7);
    assert.deepEqual(b, B.solved());
});

test('illegal move changes nothing', () => {
    const b = B.solved();
    assert.deepEqual(B.move(b, 0), b);
});

test('no wrap across rows', () => {
    const b = [0, 1, 2, 8, 3, 4, 5, 6, 7];
    assert.ok(!B.canMove(b, 2));
});

test('scramble is a permutation and not solved', () => {
    for (let i = 0; i < 50; i++) {
        const b = B.scramble();
        assert.deepEqual([...b].sort(), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
        assert.ok(!B.isSolved(b));
    }
});

test('scramble retries when it lands solved', () => {
    for (let i = 0; i < 50; i++) assert.ok(!B.isSolved(B.scramble(Math.random, 2)));
});

test('scramble is solvable', () => {
    for (let i = 0; i < 50; i++) assert.ok(isReachable(B.scramble()));
});
