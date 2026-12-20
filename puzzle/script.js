$(document).ready(function () {
    getTodayPuzzle();
});

const B = window.PuzzleBoard;
let board, undoStack, moves, pieces, solvedAlready, giftNumber;

function getTodayPuzzle() {
    fetch("puzzles.json").then(r => r.json())
        .then(puzzles => {
            const dayParam = new URLSearchParams(window.location.search).get("day");
            const todayKey = dayParam || new Date().toLocaleDateString('nl-BE', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
            console.log(`Looking up day ${todayKey}`);
            const puzzle = puzzles[todayKey];
            if (puzzle) {
                loadPuzzle(puzzle);
            } else {
                showNoGift();
            }
        })
        .catch(err => {
            console.error(err);
            showMessage("Kon de puzzels niet laden.");
        });
}

function loadPuzzle(puzzle) {
    const src = `photos/${puzzle.photo}`;
    const img = new Image();
    img.onload = () => startPuzzle(puzzle, src, img.naturalWidth / img.naturalHeight || 1);
    img.onerror = () => showMessage(`Foto niet gevonden: ${puzzle.photo}`);
    img.src = src;
}

function startPuzzle(puzzle, src, ratio) {
    $("#statusText").remove();
    $("#game").prop("hidden", false);
    const boardEl = $("#board").css({
        "aspect-ratio": String(ratio),
        "width": `min(100%, calc(60vh * ${ratio}))`
    }).empty();
    pieces = [];
    for (let p = 0; p <= B.GAP; p++) {
        const piece = $('<div class="piece"></div>').css({
            "background-image": `url("${src}")`,
            "background-position": `${(p % B.SIZE) * 50}% ${Math.floor(p / B.SIZE) * 50}%`
        });
        if (p === B.GAP) piece.addClass("gap-piece");
        piece.on("click", () => tap(p));
        boardEl.append(piece);
        pieces.push(piece);
    }
    $("#undoBtn").off("click").on("click", undo);
    $("#shuffleBtn").off("click").on("click", rescramble);
    solvedAlready = false;
    giftNumber = puzzle.giftNumber;
    rescramble();
}

function rescramble() {
    board = B.scramble();
    undoStack = [];
    moves = 0;
    render();
}

function tap(piece) {
    if (solvedAlready || piece === B.GAP) return;
    const pos = board.indexOf(piece);
    if (!B.canMove(board, pos)) return;
    undoStack.push(board);
    board = B.move(board, pos);
    moves++;
    render();
    if (B.isSolved(board)) win();
}

function undo() {
    if (solvedAlready || undoStack.length === 0) return;
    board = undoStack.pop();
    moves--;
    render();
}

function render() {
    board.forEach((piece, pos) => {
        pieces[piece].css({
            left: `${(pos % B.SIZE) * 100 / B.SIZE}%`,
            top: `${Math.floor(pos / B.SIZE) * 100 / B.SIZE}%`
        });
    });
    $("#moves").text(`Zetten: ${moves}`);
    $("#undoBtn").prop("disabled", undoStack.length === 0);
}

function win() {
    solvedAlready = true;
    $(".controls").remove();
    $("#board").addClass("solved");
    pieces[B.GAP].addClass("revealed");
    setTimeout(() => {
        $("#game").append(`
            <div class="answer-message">
                Juist, je verdient cadeautje ${giftNumber}!
            </div>
        `);
    }, 800);
}

function showMessage(text) {
    const card = $(".card");
    card.empty();
    card.append($('<h1 id="statusText"></h1>').text(text));
}

function showNoGift() {
    const card = $(".card");
    card.empty();
    card.append(`
        <h1 id="statusText">Helaas, geen cadeautje vandaag!</h1>
        <img class="shame" src="shame.jfif" alt="Helaas">
    `);
}
