// DOM Elements
const grid = document.querySelector(".grid");
const scoreDisplay = document.getElementById("score");
const gameOverDisplay = document.querySelector(".game-over");
const gameWinDisplay = document.querySelector(".game-win");
const autoPlayBtn = document.getElementById("auto-play-btn");
const restartBtn = document.getElementById("restart-btn");
const howToPlayBtn = document.getElementById("how-to-play-btn");
const modal = document.getElementById("how-to-play-modal");
const closeBtn = document.querySelector(".close-btn");

// Game State
let board = [];
let score = 0;
const size = 4;
let isAutoPlay = false;
let autoPlayInterval;
let hasWon = false;

// Initialize the game
function init() {
  board = Array.from({ length: size }, () => Array(size).fill(0));
  addRandomTile();
  addRandomTile();
  updateGrid();
  score = 0;
  hasWon = false;
  gameWinDisplay.style.display = "none";
  gameOverDisplay.style.display = "none";
}

// Add a random tile (2 or 4) to the board
function addRandomTile() {
  const emptyCells = [];
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (board[row][col] === 0) {
        emptyCells.push({ row, col });
      }
    }
  }
  if (emptyCells.length > 0) {
    const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    board[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;
  }
}

// Update the grid display
function updateGrid() {
  grid.innerHTML = "";
  let has2048 = false;
  
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const cell = document.createElement("div");
      const value = board[row][col];
      cell.textContent = value === 0 ? "" : value;
      cell.className = `tile-${value}`;
      grid.appendChild(cell);
      
      if (value === 2048) {
        has2048 = true;
      }
    }
  }
  
  scoreDisplay.textContent = score;
  
  if (has2048 && !hasWon) {
    hasWon = true;
    gameWinDisplay.style.display = "block";
    stopAutoPlay();
  }
  
  if (!hasWon) {
    checkGameOver();
  }
}

// Move tiles up
function moveUp() {
  let moved = false;
  for (let col = 0; col < size; col++) {
    for (let row = 1; row < size; row++) {
      if (board[row][col] !== 0) {
        let currentRow = row;
        while (currentRow > 0 && board[currentRow - 1][col] === 0) {
          board[currentRow - 1][col] = board[currentRow][col];
          board[currentRow][col] = 0;
          currentRow--;
          moved = true;
        }
        if (currentRow > 0 && board[currentRow - 1][col] === board[currentRow][col]) {
          board[currentRow - 1][col] *= 2;
          score += board[currentRow - 1][col];
          board[currentRow][col] = 0;
          moved = true;
        }
      }
    }
  }
  if (moved) addRandomTile();
  return moved;
}

// Move tiles down
function moveDown() {
  let moved = false;
  for (let col = 0; col < size; col++) {
    for (let row = size - 2; row >= 0; row--) {
      if (board[row][col] !== 0) {
        let currentRow = row;
        while (currentRow < size - 1 && board[currentRow + 1][col] === 0) {
          board[currentRow + 1][col] = board[currentRow][col];
          board[currentRow][col] = 0;
          currentRow++;
          moved = true;
        }
        if (currentRow < size - 1 && board[currentRow + 1][col] === board[currentRow][col]) {
          board[currentRow + 1][col] *= 2;
          score += board[currentRow + 1][col];
          board[currentRow][col] = 0;
          moved = true;
        }
      }
    }
  }
  if (moved) addRandomTile();
  return moved;
}

// Move tiles left
function moveLeft() {
  let moved = false;
  for (let row = 0; row < size; row++) {
    for (let col = 1; col < size; col++) {
      if (board[row][col] !== 0) {
        let currentCol = col;
        while (currentCol > 0 && board[row][currentCol - 1] === 0) {
          board[row][currentCol - 1] = board[row][currentCol];
          board[row][currentCol] = 0;
          currentCol--;
          moved = true;
        }
        if (currentCol > 0 && board[row][currentCol - 1] === board[row][currentCol]) {
          board[row][currentCol - 1] *= 2;
          score += board[row][currentCol - 1];
          board[row][currentCol] = 0;
          moved = true;
        }
      }
    }
  }
  if (moved) addRandomTile();
  return moved;
}

// Move tiles right
function moveRight() {
  let moved = false;
  for (let row = 0; row < size; row++) {
    for (let col = size - 2; col >= 0; col--) {
      if (board[row][col] !== 0) {
        let currentCol = col;
        while (currentCol < size - 1 && board[row][currentCol + 1] === 0) {
          board[row][currentCol + 1] = board[row][currentCol];
          board[row][currentCol] = 0;
          currentCol++;
          moved = true;
        }
        if (currentCol < size - 1 && board[row][currentCol + 1] === board[row][currentCol]) {
          board[row][currentCol + 1] *= 2;
          score += board[row][currentCol + 1];
          board[row][currentCol] = 0;
          moved = true;
        }
      }
    }
  }
  if (moved) addRandomTile();
  return moved;
}

// Check if the game is over
function checkGameOver() {
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (board[row][col] === 0) return;
      if (row < size - 1 && board[row][col] === board[row + 1][col]) return;
      if (col < size - 1 && board[row][col] === board[row][col + 1]) return;
    }
  }
  gameOverDisplay.style.display = "block";
  stopAutoPlay();
}

// Auto-play logic
function autoPlay() {
  if (hasWon) {
    stopAutoPlay();
    return;
  }
  
  const moves = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"];
  const randomMove = moves[Math.floor(Math.random() * moves.length)];
  
  if (randomMove === "ArrowUp") moveUp();
  else if (randomMove === "ArrowDown") moveDown();
  else if (randomMove === "ArrowLeft") moveLeft();
  else if (randomMove === "ArrowRight") moveRight();
  
  updateGrid();
}

// Toggle auto-play
function toggleAutoPlay() {
  isAutoPlay = !isAutoPlay;
  autoPlayBtn.textContent = isAutoPlay ? "Stop Auto-Play" : "Start Auto-Play";
  if (isAutoPlay) {
    autoPlayInterval = setInterval(autoPlay, 300);
  } else {
    clearInterval(autoPlayInterval);
  }
}

// Stop auto-play
function stopAutoPlay() {
  if (isAutoPlay) {
    isAutoPlay = false;
    clearInterval(autoPlayInterval);
    autoPlayBtn.textContent = "Start Auto-Play";
  }
}

// Event Listeners
document.addEventListener("keydown", (e) => {
  if (hasWon) return;
  
  if (e.key === "ArrowUp") moveUp();
  else if (e.key === "ArrowDown") moveDown();
  else if (e.key === "ArrowLeft") moveLeft();
  else if (e.key === "ArrowRight") moveRight();
  
  updateGrid();
});

autoPlayBtn.addEventListener("click", toggleAutoPlay);
restartBtn.addEventListener("click", init);

// Modal functionality
howToPlayBtn.addEventListener("click", () => {
  modal.style.display = "block";
});

closeBtn.addEventListener("click", () => {
  modal.style.display = "none";
});

window.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.style.display = "none";
  }
});

// Start the game
init();