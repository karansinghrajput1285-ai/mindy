// Constants
const SIZE = 8;
let board = [];
let currentPlayer = 'black';
let gameMode = 'pvp';
let difficulty = 'easy';
let moveHistory = [];

const gameContainer = document.getElementById('game');
const currentPlayerDisplay = document.getElementById('current-player');
const blackCount = document.getElementById('black-count');
const whiteCount = document.getElementById('white-count');
const modeSelector = document.getElementById('mode');
const difficultySelector = document.getElementById('difficulty');
const restartBtn = document.getElementById('restart');
const undoBtn = document.getElementById('undo');
const toast = document.getElementById('toast');

modeSelector.addEventListener('change', (e) => {
  gameMode = e.target.value;
  difficultySelector.style.display = gameMode === 'pvc' ? 'inline' : 'none';
  resetGame();
});

difficultySelector.addEventListener('change', (e) => {
  difficulty = e.target.value;
});

restartBtn.addEventListener('click', resetGame);
undoBtn.addEventListener('click', undoMove);

function initBoard() {
  board = Array(SIZE).fill(null).map(() => Array(SIZE).fill(null));
  board[3][3] = 'white';
  board[3][4] = 'black';
  board[4][3] = 'black';
  board[4][4] = 'white';
  moveHistory = [];
}

function renderBoard() {
  gameContainer.innerHTML = '';
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.dataset.row = row;
      cell.dataset.col = col;

      if (board[row][col]) {
        const disk = document.createElement('div');
        disk.classList.add('disk', board[row][col]);
        cell.appendChild(disk);
      }

      if (isValidMove(row, col, currentPlayer)) {
        cell.classList.add('valid');
        cell.addEventListener('click', () => makeMove(row, col, currentPlayer));
      }

      gameContainer.appendChild(cell);
    }
  }
  updateScores();
  currentPlayerDisplay.textContent = currentPlayer.charAt(0).toUpperCase() + currentPlayer.slice(1);
}

function updateScores() {
  let black = 0, white = 0;
  board.flat().forEach(cell => {
    if (cell === 'black') black++;
    if (cell === 'white') white++;
  });
  blackCount.textContent = black;
  whiteCount.textContent = white;
  if (black + white === SIZE * SIZE || (!hasValidMoves('black') && !hasValidMoves('white'))) {
    showToast(black > white ? 'Black wins!' : white > black ? 'White wins!' : 'It\'s a draw!');
  }
}

function isValidMove(row, col, player) {
  if (board[row][col]) return false;
  return getFlippableDisks(row, col, player).length > 0;
}

function getFlippableDisks(row, col, player) {
  const directions = [
    [-1, 0], [1, 0], [0, -1], [0, 1],
    [-1, -1], [-1, 1], [1, -1], [1, 1],
  ];
  const opponent = player === 'black' ? 'white' : 'black';
  let disksToFlip = [];

  for (const [dr, dc] of directions) {
    let r = row + dr, c = col + dc;
    let line = [];
    while (r >= 0 && r < SIZE && c >= 0 && c < SIZE && board[r][c] === opponent) {
      line.push([r, c]);
      r += dr; c += dc;
    }
    if (r >= 0 && r < SIZE && c >= 0 && c < SIZE && board[r][c] === player) {
      disksToFlip.push(...line);
    }
  }

  return disksToFlip;
}

function makeMove(row, col, player) {
  const disksToFlip = getFlippableDisks(row, col, player);
  if (disksToFlip.length === 0) return;

  moveHistory.push(JSON.parse(JSON.stringify(board)));
  board[row][col] = player;
  for (const [r, c] of disksToFlip) {
    board[r][c] = player;
  }

  currentPlayer = currentPlayer === 'black' ? 'white' : 'black';
  renderBoard();

  if (!hasValidMoves(currentPlayer)) {
    currentPlayer = currentPlayer === 'black' ? 'white' : 'black';
    if (!hasValidMoves(currentPlayer)) {
      updateScores();
    } else {
      showToast(currentPlayer.charAt(0).toUpperCase() + currentPlayer.slice(1) + ' has no moves! Turn skipped.');
    }
  }

  if (gameMode === 'pvc' && currentPlayer === 'white') {
    setTimeout(() => botMove(), 500);
  }
}

function hasValidMoves(player) {
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (isValidMove(row, col, player)) return true;
    }
  }
  return false;
}

function resetGame() {
  currentPlayer = 'black';
  initBoard();
  renderBoard();
}

function undoMove() {
  if (moveHistory.length > 0) {
    board = moveHistory.pop();
    currentPlayer = currentPlayer === 'black' ? 'white' : 'black';
    renderBoard();
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

function botMove() {
  const moves = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (isValidMove(r, c, 'white')) moves.push([r, c]);
    }
  }
  if (moves.length === 0) return;

  let selected;
  if (difficulty === 'easy') {
    selected = moves[Math.floor(Math.random() * moves.length)];
  } else if (difficulty === 'medium') {
    selected = moves.sort((a, b) => getFlippableDisks(b[0], b[1], 'white').length - getFlippableDisks(a[0], a[1], 'white').length)[0];
  } else {
    // Hard: Minimize opponent next best move
    selected = moves.sort((a, b) => {
      const futureBoardA = JSON.parse(JSON.stringify(board));
      const disksA = getFlippableDisks(a[0], a[1], 'white');
      futureBoardA[a[0]][a[1]] = 'white';
      disksA.forEach(([r, c]) => futureBoardA[r][c] = 'white');
      const oppMovesA = countMoves(futureBoardA, 'black');

      const futureBoardB = JSON.parse(JSON.stringify(board));
      const disksB = getFlippableDisks(b[0], b[1], 'white');
      futureBoardB[b[0]][b[1]] = 'white';
      disksB.forEach(([r, c]) => futureBoardB[r][c] = 'white');
      const oppMovesB = countMoves(futureBoardB, 'black');

      return oppMovesA - oppMovesB;
    })[0];
  }
  makeMove(selected[0], selected[1], 'white');
}

function countMoves(tempBoard, player) {
  let count = 0;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!tempBoard[r][c]) {
        const directions = [
          [-1, 0], [1, 0], [0, -1], [0, 1],
          [-1, -1], [-1, 1], [1, -1], [1, 1],
        ];
        const opponent = player === 'black' ? 'white' : 'black';
        for (const [dr, dc] of directions) {
          let r2 = r + dr, c2 = c + dc, found = false;
          while (r2 >= 0 && r2 < SIZE && c2 >= 0 && c2 < SIZE && tempBoard[r2][c2] === opponent) {
            r2 += dr; c2 += dc; found = true;
          }
          if (found && r2 >= 0 && r2 < SIZE && c2 >= 0 && c2 < SIZE && tempBoard[r2][c2] === player) {
            count++;
            break;
          }
        }
      }
    }
  }
  return count;
}

// Initialize game on load
resetGame();
// How to Play Modal Logic
const howToPlayBtn = document.getElementById("howToPlayBtn");
const howToPlayModal = document.getElementById("howToPlayModal");
const closeBtn = document.querySelector(".close");

howToPlayBtn.addEventListener("click", () => {
  howToPlayModal.style.display = "block";
});

closeBtn.addEventListener("click", () => {
  howToPlayModal.style.display = "none";
});

window.addEventListener("click", (event) => {
  if (event.target === howToPlayModal) {
    howToPlayModal.style.display = "none";
  }
});
