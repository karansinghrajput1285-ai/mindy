document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const gridElement = document.getElementById('grid');
    const numberPool = document.getElementById('number-pool');
    const startBtn = document.getElementById('start-btn');
    const checkBtn = document.getElementById('check-btn');
    const restartBtn = document.getElementById('restart-btn');
    const rulesBtn = document.getElementById('rules-btn');
    const easyBtn = document.getElementById('easy-btn');
    const mediumBtn = document.getElementById('medium-btn');
    const hardBtn = document.getElementById('hard-btn');
    const messageElement = document.getElementById('message');
    const modal = document.getElementById('rules-modal');
    const closeBtn = document.querySelector('.close');

    // Game State
    let size = 3;
    let magicConstant = 15;
    let board = [];
    let fixedCells = [];
    let availableNumbers = [];
    let selectedNumber = null;
    let gameActive = false;

    // Initialize the game
    function initGame() {
        // Calculate magic constant
        magicConstant = size * (size * size + 1) / 2;
        
        // Create empty board
        board = Array.from({ length: size }, () => Array(size).fill(0));
        fixedCells = Array.from({ length: size }, () => Array(size).fill(false));
        
        // Generate numbers 1 to n²
        availableNumbers = Array.from({ length: size * size }, (_, i) => i + 1);
        
        // Generate a valid magic square to sample from
        const solution = generateMagicSquare(size);
        
        // Pre-fill cells (4 for 3×3, 6 for 4×4, 8 for 5×5)
        const cellsToFill = size === 3 ? 4 : size === 4 ? 6 : 8;
        let filled = 0;
        
        while (filled < cellsToFill) {
            const row = Math.floor(Math.random() * size);
            const col = Math.floor(Math.random() * size);
            
            if (board[row][col] === 0) {
                board[row][col] = solution[row][col];
                fixedCells[row][col] = true;
                
                // Remove from available numbers
                const index = availableNumbers.indexOf(solution[row][col]);
                if (index !== -1) {
                    availableNumbers.splice(index, 1);
                }
                
                filled++;
            }
        }
        
        // Create UI
        createGrid();
        createNumberPool();
        
        // Update UI
        checkBtn.disabled = false;
        gameActive = true;
        clearMessage();
    }

    // Generate a valid magic square
    function generateMagicSquare(n) {
        if (n === 3) {
            return [
                [8, 1, 6],
                [3, 5, 7],
                [4, 9, 2]
            ];
        } else if (n === 4) {
            return [
                [16, 3, 2, 13],
                [5, 10, 11, 8],
                [9, 6, 7, 12],
                [4, 15, 14, 1]
            ];
        } else {
            // Siamese method for odd squares
            const square = Array.from({ length: n }, () => Array(n).fill(0));
            let i = Math.floor(n / 2);
            let j = n - 1;
            
            for (let num = 1; num <= n * n; num++) {
                square[i][j] = num;
                
                // Next position
                let nextI = (i - 1 + n) % n;
                let nextJ = (j + 1) % n;
                
                if (square[nextI][nextJ] !== 0) {
                    j = (j - 1 + n) % n;
                } else {
                    i = nextI;
                    j = nextJ;
                }
            }
            
            return square;
        }
    }

    // Create the grid UI
    function createGrid() {
        gridElement.innerHTML = '';
        gridElement.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
        
        for (let row = 0; row < size; row++) {
            for (let col = 0; col < size; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                if (board[row][col] !== 0) {
                    cell.textContent = board[row][col];
                    if (fixedCells[row][col]) {
                        cell.classList.add('fixed');
                    } else {
                        cell.classList.add('editable');
                    }
                } else {
                    cell.classList.add('empty');
                }
                
                cell.addEventListener('click', () => handleCellClick(row, col));
                gridElement.appendChild(cell);
            }
        }
    }

    // Create number pool UI
    function createNumberPool() {
        numberPool.innerHTML = '';
        
        availableNumbers.forEach(num => {
            const btn = document.createElement('button');
            btn.className = 'number-btn';
            btn.textContent = num;
            btn.dataset.number = num;
            btn.addEventListener('click', () => selectNumber(num));
            numberPool.appendChild(btn);
        });
    }

    // Select a number from the pool
    function selectNumber(num) {
        // Deselect previous
        if (selectedNumber) {
            document.querySelector(`.number-btn[data-number="${selectedNumber}"]`)
                .classList.remove('selected');
        }
        
        selectedNumber = num;
        document.querySelector(`.number-btn[data-number="${num}"]`)
            .classList.add('selected');
    }

    // Handle cell clicks
    function handleCellClick(row, col) {
        if (!gameActive || fixedCells[row][col]) return;
        
        const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
        
        // If cell has a number, remove it
        if (board[row][col] !== 0) {
            availableNumbers.push(board[row][col]);
            board[row][col] = 0;
            cell.textContent = '';
            cell.classList.remove('editable');
            cell.classList.add('empty');
            createNumberPool();
            if (selectedNumber === availableNumbers[availableNumbers.length - 1]) {
                selectNumber(availableNumbers[availableNumbers.length - 1]);
            }
            return;
        }
        
        // If no number selected, return
        if (!selectedNumber) {
            showMessage('Please select a number first!', 'error');
            return;
        }
        
        // Place the selected number
        board[row][col] = selectedNumber;
        cell.textContent = selectedNumber;
        cell.classList.remove('empty');
        cell.classList.add('editable');
        
        // Remove from available numbers
        const index = availableNumbers.indexOf(selectedNumber);
        if (index !== -1) {
            availableNumbers.splice(index, 1);
        }
        
        // Update UI
        createNumberPool();
        selectedNumber = null;
        clearMessage();
    }

    // Check the solution
    function checkSolution() {
        if (!gameActive) return;
        
        // Check if all cells are filled
        for (let row = 0; row < size; row++) {
            for (let col = 0; col < size; col++) {
                if (board[row][col] === 0) {
                    showMessage('Please fill all cells before checking!', 'error');
                    return;
                }
            }
        }
        
        // Check rows
        for (let row = 0; row < size; row++) {
            const rowSum = board[row].reduce((a, b) => a + b, 0);
            if (rowSum !== magicConstant) {
                showMessage(`Row ${row + 1} doesn't sum to ${magicConstant}!`, 'error');
                return;
            }
        }
        
        // Check columns
        for (let col = 0; col < size; col++) {
            let colSum = 0;
            for (let row = 0; row < size; row++) {
                colSum += board[row][col];
            }
            if (colSum !== magicConstant) {
                showMessage(`Column ${col + 1} doesn't sum to ${magicConstant}!`, 'error');
                return;
            }
        }
        
// Check diagonals
let diag1Sum = 0;
let diag2Sum = 0;
for (let i = 0; i < size; i++) {
    diag1Sum += board[i][i];
    diag2Sum += board[i][size - 1 - i];
}

if (diag1Sum !== magicConstant || diag2Sum !== magicConstant) {
    showMessage('Diagonals don\'t sum correctly!', 'error');
    return;
}

// Victory!
showMessage('You Win!', 'success');
gridElement.classList.add('win-animation');
gameActive = false;
}

// Set difficulty
function setDifficulty(newSize) {
size = newSize;
easyBtn.classList.remove('active');
mediumBtn.classList.remove('active');
hardBtn.classList.remove('active');

if (size === 3) {
    easyBtn.classList.add('active');
} else if (size === 4) {
    mediumBtn.classList.add('active');
} else {
    hardBtn.classList.add('active');
}
}

// Show message
function showMessage(text, type) {
messageElement.textContent = text;
messageElement.className = `message ${type}`;
}

// Clear message
function clearMessage() {
messageElement.textContent = '';
messageElement.className = 'message';
}

// Event Listeners
startBtn.addEventListener('click', initGame);
checkBtn.addEventListener('click', checkSolution);
restartBtn.addEventListener('click', () => {
gridElement.classList.remove('win-animation');
initGame();
});
rulesBtn.addEventListener('click', () => modal.style.display = 'block');
closeBtn.addEventListener('click', () => modal.style.display = 'none');
window.addEventListener('click', (e) => {
if (e.target === modal) {
    modal.style.display = 'none';
}
});

easyBtn.addEventListener('click', () => setDifficulty(3));
mediumBtn.addEventListener('click', () => setDifficulty(4));
hardBtn.addEventListener('click', () => setDifficulty(5));

// Initialize with easy difficulty
setDifficulty(3);
});