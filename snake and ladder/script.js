const board = document.getElementById('board');
const svgLayer = document.getElementById('svg-layer');
const diceEl = document.getElementById('dice');
const rollBtn = document.getElementById('roll-btn');
const resetBtn = document.getElementById('reset-btn');
const turnIndicator = document.getElementById('turn-indicator');
const p1PosEl = document.getElementById('p1-pos');
const p2PosEl = document.getElementById('p2-pos');
const gameLog = document.getElementById('game-log');
const p1Ui = document.querySelector('.player.p1');
const p2Ui = document.querySelector('.player.p2');

const numCells = 100;
let cellsMap = {}; // maps cell number to its DOM element
let currentPlayer = 1;
let p1Pos = 1;
let p2Pos = 1;
let gameActive = true;

const snakes = {
    99: 54,
    90: 48,
    76: 36,
    53: 15,
    40: 3,
    27: 5
};

const ladders = {
    4: 25,
    13: 46,
    33: 49,
    42: 63,
    50: 69,
    62: 81,
    74: 92
};

const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

// Initialize Board
function initBoard() {
    board.innerHTML = '<svg id="svg-layer" class="svg-layer"></svg>';
    cellsMap = {};
    
    // Create cells
    let cellOrder = [];
    for (let row = 9; row >= 0; row--) {
        let rowCells = [];
        for (let col = 0; col < 10; col++) {
            rowCells.push(row * 10 + col + 1);
        }
        if (row % 2 === 1) { // 9, 7, 5, 3, 1 are reversed (left to right 100-91 is reverse of 91-100)
            rowCells.reverse();
        }
        cellOrder.push(...rowCells);
    }

    cellOrder.forEach(num => {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.id = `cell-${num}`;
        cell.innerText = num;
        board.appendChild(cell);
        cellsMap[num] = cell;
    });

    // Create tokens
    const t1 = document.createElement('div');
    t1.classList.add('token', 'p1-token');
    t1.id = 'token-1';
    
    const t2 = document.createElement('div');
    t2.classList.add('token', 'p2-token');
    t2.id = 'token-2';

    board.appendChild(t1);
    board.appendChild(t2);

    // Initial positioning
    setTimeout(() => {
        updateTokenPosition(1, 1);
        updateTokenPosition(2, 1);
        drawSnakesAndLadders();
    }, 100);
}

function getCenterOffset(cellEl) {
    const boardRect = board.getBoundingClientRect();
    const cellRect = cellEl.getBoundingClientRect();
    return {
        x: cellRect.left - boardRect.left + cellRect.width / 2,
        y: cellRect.top - boardRect.top + cellRect.height / 2
    };
}

function updateTokenPosition(player, pos) {
    const cell = cellsMap[pos];
    const token = document.getElementById(`token-${player}`);
    if (!cell || !token) return;

    const offset = getCenterOffset(cell);
    // Add slight offset so tokens don't perfectly overlap
    const shiftX = player === 1 ? -10 : 10;
    const shiftY = player === 1 ? -10 : 10;
    
    token.style.transform = `translate(${offset.x + shiftX - 10}px, ${offset.y + shiftY - 10}px)`; // -10 for half token width
}

function log(msg) {
    const li = document.createElement('li');
    li.innerText = msg;
    gameLog.prepend(li);
}

function switchTurn() {
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    turnIndicator.innerText = `Player ${currentPlayer}'s Turn`;
    if (currentPlayer === 1) {
        p1Ui.classList.add('active');
        p2Ui.classList.remove('active');
    } else {
        p2Ui.classList.add('active');
        p1Ui.classList.remove('active');
    }
}

function rollDice() {
    if (!gameActive) return;
    
    rollBtn.disabled = true;
    diceEl.classList.add('rolling');
    
    setTimeout(() => {
        diceEl.classList.remove('rolling');
        const roll = Math.floor(Math.random() * 6) + 1;
        diceEl.innerText = diceFaces[roll - 1];
        
        log(`Player ${currentPlayer} rolled a ${roll}`);
        movePlayer(currentPlayer, roll);
    }, 500);
}

function movePlayer(player, roll) {
    let currentPos = player === 1 ? p1Pos : p2Pos;
    let newPos = currentPos + roll;

    if (newPos > numCells) {
        log(`Player ${player} needs exactly ${numCells - currentPos} to win!`);
        finishTurn();
        return;
    }

    // Move to new position
    updatePlayerState(player, newPos);
    updateTokenPosition(player, newPos);

    if (newPos === numCells) {
        log(`🎉 Player ${player} Wins! 🎉`);
        turnIndicator.innerText = `Player ${player} Wins!`;
        gameActive = false;
        rollBtn.disabled = true;
        return;
    }

    // Check for snake or ladder after animation
    setTimeout(() => {
        checkSnakeOrLadder(player, newPos);
    }, 600);
}

function checkSnakeOrLadder(player, pos) {
    if (snakes[pos]) {
        log(`Oh no! Player ${player} got bitten by a snake. Sliding down to ${snakes[pos]}`);
        updatePlayerState(player, snakes[pos]);
        updateTokenPosition(player, snakes[pos]);
    } else if (ladders[pos]) {
        log(`Yay! Player ${player} found a ladder. Climbing up to ${ladders[pos]}`);
        updatePlayerState(player, ladders[pos]);
        updateTokenPosition(player, ladders[pos]);
    }
    
    setTimeout(finishTurn, 500);
}

function updatePlayerState(player, pos) {
    if (player === 1) {
        p1Pos = pos;
        p1PosEl.innerText = pos;
    } else {
        p2Pos = pos;
        p2PosEl.innerText = pos;
    }
}

function finishTurn() {
    if (gameActive) {
        switchTurn();
        rollBtn.disabled = false;
    }
}

function resetGame() {
    p1Pos = 1;
    p2Pos = 1;
    currentPlayer = 1;
    gameActive = true;
    
    p1PosEl.innerText = 1;
    p2PosEl.innerText = 1;
    
    turnIndicator.innerText = "Player 1's Turn";
    p1Ui.classList.add('active');
    p2Ui.classList.remove('active');
    
    diceEl.innerText = '⚀';
    rollBtn.disabled = false;
    
    gameLog.innerHTML = '<li>Game Restarted! Player 1 to roll.</li>';
    
    updateTokenPosition(1, 1);
    updateTokenPosition(2, 1);
}

function drawLine(startPos, endPos, className) {
    const svg = document.getElementById('svg-layer');
    if (!svg) return;

    const startCell = cellsMap[startPos];
    const endCell = cellsMap[endPos];

    if (!startCell || !endCell) return;

    const startOffset = getCenterOffset(startCell);
    const endOffset = getCenterOffset(endCell);

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', startOffset.x);
    line.setAttribute('y1', startOffset.y);
    line.setAttribute('x2', endOffset.x);
    line.setAttribute('y2', endOffset.y);
    line.classList.add(className);

    svg.appendChild(line);
}

function drawSnakesAndLadders() {
    const svg = document.getElementById('svg-layer');
    if (svg) svg.innerHTML = ''; // Clear existing
    
    for (const [start, end] of Object.entries(snakes)) {
        drawLine(parseInt(start), end, 'snake-line');
    }
    
    for (const [start, end] of Object.entries(ladders)) {
        drawLine(parseInt(start), end, 'ladder-line');
    }
}

// Event Listeners
rollBtn.addEventListener('click', rollDice);
resetBtn.addEventListener('click', resetGame);
window.addEventListener('resize', () => {
    updateTokenPosition(1, p1Pos);
    updateTokenPosition(2, p2Pos);
    drawSnakesAndLadders();
});

// Init
initBoard();
