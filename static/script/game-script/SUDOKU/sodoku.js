document.addEventListener('DOMContentLoaded', () => {
    const board = document.getElementById('board');
    const newGameBtn = document.getElementById('new-game');
    const checkBtn = document.getElementById('check');
    const solveBtn = document.getElementById('solve');
    const difficultySelect = document.getElementById('difficulty');
    const messageEl = document.getElementById('message');
    const numberButtons = document.querySelectorAll('.num-btn');
    
    let selectedCell = null;
    let boardState = Array(9).fill().map(() => Array(9).fill(0));
    let solution = Array(9).fill().map(() => Array(9).fill(0));
    let fixedCells = Array(9).fill().map(() => Array(9).fill(false));
    
    // Initialize the board
    function initializeBoard() {
        board.innerHTML = '';
        
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                cell.addEventListener('click', () => selectCell(cell, row, col));
                
                board.appendChild(cell);
            }
        }
        
        // Add horizontal dividers
        for (let i = 1; i < 3; i++) {
            const divider = document.createElement('div');
            divider.className = 'row-divider';
            divider.style.gridRow = (i * 4 );
            board.appendChild(divider);
        }
    }
    
    // Select a cell
    function selectCell(cell, row, col) {
        // Deselect previous cell
        if (selectedCell) {
            selectedCell.classList.remove('selected');
            highlightRelatedCells(false);
        }
        
        // Don't select fixed cells
        if (fixedCells[row][col]) return;
        
        // Select new cell
        selectedCell = cell;
        cell.classList.add('selected');
        highlightRelatedCells(true);
    }
    
    // Highlight related cells (same row, column, or box)
    function highlightRelatedCells(highlight) {
        if (!selectedCell) return;
        
        const row = parseInt(selectedCell.dataset.row);
        const col = parseInt(selectedCell.dataset.col);
        
        // Get all cells
        const cells = document.querySelectorAll('.cell');
        
        cells.forEach(cell => {
            const cellRow = parseInt(cell.dataset.row);
            const cellCol = parseInt(cell.dataset.col);
            
            // Skip the selected cell itself
            if (cellRow === row && cellCol === col) return;
            
            // Check if cell is in same row, column, or 3x3 box
            const sameRow = cellRow === row;
            const sameCol = cellCol === col;
            const sameBox = Math.floor(cellRow / 3) === Math.floor(row / 3) && 
                             Math.floor(cellCol / 3) === Math.floor(col / 3);
            
            if (highlight && (sameRow || sameCol || sameBox)) {
                cell.classList.add('highlighted');
            } else {
                cell.classList.remove('highlighted');
            }
        });
    }
    
    // Update the board display
    function updateBoardDisplay() {
        const cells = document.querySelectorAll('.cell');
        
        cells.forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            const value = boardState[row][col];
            
            cell.textContent = value === 0 ? '' : value;
            
            // Reset classes
            cell.className = 'cell';
            if (fixedCells[row][col]) {
                cell.classList.add('fixed');
            }
            
            // If this cell is selected, reapply selected class
            if (selectedCell && 
                parseInt(selectedCell.dataset.row) === row && 
                parseInt(selectedCell.dataset.col) === col) {
                cell.classList.add('selected');
            }
        });
    }
    
    // Generate a new Sudoku puzzle
    function generateNewPuzzle() {
        messageEl.textContent = '';
        
        // Reset board state
        boardState = Array(9).fill().map(() => Array(9).fill(0));
        fixedCells = Array(9).fill().map(() => Array(9).fill(false));
        
        // Generate a complete solution
        generateSolution();
        
        // Copy solution to board state
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                solution[row][col] = boardState[row][col];
            }
        }
        
        // Remove numbers to create puzzle based on difficulty
        const difficulty = difficultySelect.value;
        let cellsToRemove;
        
        switch (difficulty) {
            case 'easy':
                cellsToRemove = 40; // 41 cells filled
                break;
            case 'medium':
                cellsToRemove = 50; // 31 cells filled
                break;
            case 'hard':
                cellsToRemove = 60; // 21 cells filled
                break;
            default:
                cellsToRemove = 40;
        }
        
        let removed = 0;
        while (removed < cellsToRemove) {
            const row = Math.floor(Math.random() * 9);
            const col = Math.floor(Math.random() * 9);
            
            if (boardState[row][col] !== 0) {
                boardState[row][col] = 0;
                removed++;
            }
        }
        
        // Mark fixed cells (non-zero)
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                fixedCells[row][col] = boardState[row][col] !== 0;
            }
        }
        
        updateBoardDisplay();
    }
    
    // Generate a complete Sudoku solution
    function generateSolution() {
        // Helper function to check if a number can be placed in a cell
        function isValid(row, col, num) {
            // Check row
            for (let c = 0; c < 9; c++) {
                if (boardState[row][c] === num) return false;
            }
            
            // Check column
            for (let r = 0; r < 9; r++) {
                if (boardState[r][col] === num) return false;
            }
            
            // Check 3x3 box
            const boxRow = Math.floor(row / 3) * 3;
            const boxCol = Math.floor(col / 3) * 3;
            
            for (let r = boxRow; r < boxRow + 3; r++) {
                for (let c = boxCol; c < boxCol + 3; c++) {
                    if (boardState[r][c] === num) return false;
                }
            }
            
            return true;
        }
        
        // Backtracking algorithm to fill the board
        function solve() {
            for (let row = 0; row < 9; row++) {
                for (let col = 0; col < 9; col++) {
                    if (boardState[row][col] === 0) {
                        // Try numbers 1-9 in random order
                        const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
                        shuffleArray(nums);
                        
                        for (const num of nums) {
                            if (isValid(row, col, num)) {
                                boardState[row][col] = num;
                                
                                if (solve()) {
                                    return true;
                                }
                                
                                boardState[row][col] = 0;
                            }
                        }
                        
                        return false;
                    }
                }
            }
            
            return true;
        }
        
        // Start with an empty board and solve it
        boardState = Array(9).fill().map(() => Array(9).fill(0));
        solve();
    }
    
    // Helper function to shuffle an array
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
    
    // Check if the current board is solved correctly
    function checkSolution() {
        // Check if all cells are filled
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (boardState[row][col] === 0) {
                    messageEl.textContent = 'Not all cells are filled!';
                    messageEl.style.color = '#e74c3c';
                    return;
                }
            }
        }
        
        // Check rows
        for (let row = 0; row < 9; row++) {
            const seen = new Set();
            for (let col = 0; col < 9; col++) {
                const num = boardState[row][col];
                if (seen.has(num)) {
                    messageEl.textContent = 'Duplicate in row ' + (row + 1);
                    messageEl.style.color = '#e74c3c';
                    return;
                }
                seen.add(num);
            }
        }
        
        // Check columns
        for (let col = 0; col < 9; col++) {
            const seen = new Set();
            for (let row = 0; row < 9; row++) {
                const num = boardState[row][col];
                if (seen.has(num)) {
                    messageEl.textContent = 'Duplicate in column ' + (col + 1);
                    messageEl.style.color = '#e74c3c';
                    return;
                }
                seen.add(num);
            }
        }
        
        // Check 3x3 boxes
        for (let boxRow = 0; boxRow < 3; boxRow++) {
            for (let boxCol = 0; boxCol < 3; boxCol++) {
                const seen = new Set();
                for (let row = boxRow * 3; row < boxRow * 3 + 3; row++) {
                    for (let col = boxCol * 3; col < boxCol * 3 + 3; col++) {
                        const num = boardState[row][col];
                        if (seen.has(num)) {
                            messageEl.textContent = 'Duplicate in box ' + (boxRow * 3 + boxCol + 1);
                            messageEl.style.color = '#e74c3c';
                            return;
                        }
                        seen.add(num);
                    }
                }
            }
        }
        
        // If all checks passed
        messageEl.textContent = 'Congratulations! Puzzle solved correctly!';
        messageEl.style.color = '#2ecc71';
    }
    
    // Solve the puzzle automatically
    function solvePuzzle() {
        // Copy the solution to the board state
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                boardState[row][col] = solution[row][col];
                fixedCells[row][col] = true; // Mark all cells as fixed
            }
        }
        
        updateBoardDisplay();
        messageEl.textContent = 'Puzzle solved!';
        messageEl.style.color = '#2ecc71';
    }
    
    // Handle number button clicks
    function handleNumberClick(number) {
        if (!selectedCell) return;
        
        const row = parseInt(selectedCell.dataset.row);
        const col = parseInt(selectedCell.dataset.col);
        
        // Don't allow modifying fixed cells
        if (fixedCells[row][col]) return;
        
        // Clear the cell if 0 is clicked
        boardState[row][col] = number === 0 ? 0 : number;
        
        // Check for errors (duplicates in row, column, or box)
        checkForErrors(row, col);
        
        updateBoardDisplay();
    }
    
    // Check for errors in the current cell
    function checkForErrors(row, col) {
        const cells = document.querySelectorAll('.cell');
        const value = boardState[row][col];
        
        // Clear all error highlights first
        cells.forEach(cell => cell.classList.remove('error'));
        
        // Skip if cell is empty
        if (value === 0) return;
        
        // Check for duplicates
        let hasError = false;
        
        // Check row
        for (let c = 0; c < 9; c++) {
            if (c !== col && boardState[row][c] === value) {
                hasError = true;
                break;
            }
        }
        
        // Check column
        for (let r = 0; r < 9; r++) {
            if (r !== row && boardState[r][col] === value) {
                hasError = true;
                break;
            }
        }
        
        // Check 3x3 box
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        
        for (let r = boxRow; r < boxRow + 3; r++) {
            for (let c = boxCol; c < boxCol + 3; c++) {
                if (r !== row && c !== col && boardState[r][c] === value) {
                    hasError = true;
                    break;
                }
            }
            if (hasError) break;
        }
        
        // Highlight errors
        if (hasError) {
            const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
            cell.classList.add('error');
        }
    }
    
    // Event listeners
    newGameBtn.addEventListener('click', generateNewPuzzle);
    checkBtn.addEventListener('click', checkSolution);
    solveBtn.addEventListener('click', solvePuzzle);
    
    numberButtons.forEach(button => {
        button.addEventListener('click', () => {
            const number = parseInt(button.dataset.number);
            handleNumberClick(number);
        });
    });
    
    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (!selectedCell) return;
        
        const key = e.key;
        
        if (key >= '1' && key <= '9') {
            handleNumberClick(parseInt(key));
        } else if (key === '0' || key === 'Backspace' || key === 'Delete') {
            handleNumberClick(0);
        } else if (key === 'ArrowUp' || key === 'ArrowDown' || 
                   key === 'ArrowLeft' || key === 'ArrowRight') {
            // Move selection with arrow keys
            const row = parseInt(selectedCell.dataset.row);
            const col = parseInt(selectedCell.dataset.col);
            
            let newRow = row;
            let newCol = col;
            
            switch (key) {
                case 'ArrowUp': newRow = Math.max(0, row - 1); break;
                case 'ArrowDown': newRow = Math.min(8, row + 1); break;
                case 'ArrowLeft': newCol = Math.max(0, col - 1); break;
                case 'ArrowRight': newCol = Math.min(8, col + 1); break;
            }
            
            if (newRow !== row || newCol !== col) {
                const newCell = document.querySelector(`.cell[data-row="${newRow}"][data-col="${newCol}"]`);
                selectCell(newCell, newRow, newCol);
            }
        }
    });
    
    // Initialize the game
    initializeBoard();
    generateNewPuzzle();
});
// How to Play functionality
document.getElementById('how-to-play').addEventListener('click', () => {
    document.getElementById('instructions-modal').style.display = 'flex';
});

document.querySelector('.close-instructions').addEventListener('click', () => {
    document.getElementById('instructions-modal').style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === document.getElementById('instructions-modal')) {
        document.getElementById('instructions-modal').style.display = 'none';
    }
});