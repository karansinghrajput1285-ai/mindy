const ROWS = 6, COLS = 7;
let board = [], currentPlayer = 1, moves = [], scores = [0, 0];
let gameOver = false, mode = 'pvp', difficulty = 'easy';

const boardDiv = document.getElementById('board');
const toast = document.getElementById('toast');
const score1 = document.getElementById('score1');
const score2 = document.getElementById('score2');

function initBoard() {
  board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  boardDiv.innerHTML = '';
  gameOver = false;
  currentPlayer = 1;
  moves = [];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.addEventListener('click', handleMove);
      boardDiv.appendChild(cell);
    }
  }
}

function handleMove(e) {
  if (gameOver) return;
  const col = +e.currentTarget.dataset.col;
  const row = getAvailableRow(col);
  if (row === -1) return;

  placeDisc(row, col, currentPlayer);
  moves.push({ row, col });

  if (checkWin(row, col)) {
    highlightWin(row, col);
    showToast(`🎉 Player ${currentPlayer} wins!`);
    scores[currentPlayer - 1]++;
    updateScores();
    gameOver = true;
    return;
  }

  if (isBoardFull()) {
    showToast("🤝 It's a draw!");
    gameOver = true;
    return;
  }

  currentPlayer = currentPlayer === 1 ? 2 : 1;

  if (mode === 'pvc' && currentPlayer === 2) {
    setTimeout(botMove, 500);
  }
}

function getAvailableRow(col) {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r][col] === 0) return r;
  }
  return -1;
}

function placeDisc(row, col, player) {
  board[row][col] = player;
  const index = row * COLS + col;
  const cell = boardDiv.children[index];
  const disc = document.createElement('div');
  disc.classList.add('disc', `player${player}`);
  cell.appendChild(disc);
}

function checkWin(row, col) {
  return checkDir(row, col, 1, 0) || checkDir(row, col, 0, 1) ||
         checkDir(row, col, 1, 1) || checkDir(row, col, 1, -1);
}

function checkDir(r, c, dr, dc) {
  const player = board[r][c];
  let count = 1;
  for (let d = 1; d < 4; d++) {
    const nr = r + dr * d, nc = c + dc * d;
    if (board[nr]?.[nc] === player) count++;
    else break;
  }
  for (let d = 1; d < 4; d++) {
    const nr = r - dr * d, nc = c - dc * d;
    if (board[nr]?.[nc] === player) count++;
    else break;
  }
  return count >= 4;
}

function highlightWin(row, col) {
  // Optional: scan in all directions again and highlight winning discs
}

function isBoardFull() {
  return board.every(row => row.every(cell => cell !== 0));
}

function botMove() {
  let col;
  if (difficulty === 'easy') {
    const available = [...Array(COLS).keys()].filter(c => getAvailableRow(c) !== -1);
    col = available[Math.floor(Math.random() * available.length)];
  } else {
    // Basic strategy for medium/hard
    col = findBestMove();
  }

  const row = getAvailableRow(col);
  if (row !== -1) {
    placeDisc(row, col, 2);
    moves.push({ row, col });

    if (checkWin(row, col)) {
      highlightWin(row, col);
      showToast("🤖 Bot wins!");
      scores[1]++;
      updateScores();
      gameOver = true;
      return;
    }

    if (isBoardFull()) {
      showToast("🤝 It's a draw!");
      gameOver = true;
      return;
    }

    currentPlayer = 1;
  }
}

function findBestMove() {
  for (let c = 0; c < COLS; c++) {
    const r = getAvailableRow(c);
    if (r === -1) continue;
    board[r][c] = 2;
    if (checkWin(r, c)) {
      board[r][c] = 0;
      return c;
    }
    board[r][c] = 0;
  }
  for (let c = 0; c < COLS; c++) {
    const r = getAvailableRow(c);
    if (r === -1) continue;
    board[r][c] = 1;
    if (checkWin(r, c)) {
      board[r][c] = 0;
      return c;
    }
    board[r][c] = 0;
  }
  return Math.floor(Math.random() * COLS);
}

function undoLastMove() {
  if (moves.length === 0 || gameOver) return;
  const { row, col } = moves.pop();
  board[row][col] = 0;
  const index = row * COLS + col;
  boardDiv.children[index].innerHTML = '';
  currentPlayer = currentPlayer === 1 ? 2 : 1;
}

function updateScores() {
  score1.textContent = scores[0];
  score2.textContent = scores[1];
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

// Events
document.getElementById('restart').addEventListener('click', initBoard);
document.getElementById('undo').addEventListener('click', undoLastMove);
document.getElementById('mode').addEventListener('change', (e) => {
  mode = e.target.value;
});
document.getElementById('difficulty').addEventListener('change', (e) => {
  difficulty = e.target.value;
});


initBoard();
// How to Play Modal functionality
document.getElementById("how-to-play-btn").addEventListener("click", function() {
  document.getElementById("how-to-play-modal").style.display = "block";
});

document.querySelector(".close-modal").addEventListener("click", function() {
  document.getElementById("how-to-play-modal").style.display = "none";
});

window.addEventListener("click", function(event) {
  const modal = document.getElementById("how-to-play-modal");
  if (event.target === modal) {
      modal.style.display = "none";
  }
});