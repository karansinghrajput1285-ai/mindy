document.addEventListener('DOMContentLoaded', () => {
    
    const grid = document.getElementById('grid');
    const startBtn = document.getElementById('start-btn');
    const nextBtn = document.getElementById('next-btn');
    const levelDisplay = document.getElementById('level');
    const scoreDisplay = document.getElementById('score');
    const livesDisplay = document.getElementById('lives');
    const messageDisplay = document.getElementById('message');
    const resultOverlay = document.getElementById('result-overlay');
    const resultTitle = document.getElementById('result-title');
    const finalScoreDisplay = document.getElementById('final-score');
    const restartBtn = document.getElementById('restart-btn');

    // Game State
    let level = 1;
    let score = 0;
    let lives = 3;
    let pattern = [];
    let playerTurn = false;
    let cells = [];
    let gridSize = 4;
    let gameActive = false;

    // Initialize the game
    function initGame() {
        createGrid();
        updateDisplay();
    }

    // Create the game grid
    function createGrid() {
        grid.innerHTML = '';
        grid.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;       
        cells = [];
        for (let i = 0; i < gridSize * gridSize; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.index = i;
            
            const cellInner = document.createElement('div');
            cellInner.className = 'cell-inner';
            
            const cellFront = document.createElement('div');
            cellFront.className = 'cell-front';
            
            const cellBack = document.createElement('div');
            cellBack.className = 'cell-back';
            
            cellInner.appendChild(cellFront);
            cellInner.appendChild(cellBack);
            cell.appendChild(cellInner);
            cell.addEventListener('click', handleCellClick);
            grid.appendChild(cell);
            cells.push(cell);
        }
    }

    // Start a new game
    function startGame() {
        gameActive = true;
        level = 1;
        score = 0;
        lives = 3;
        gridSize = 4;
        updateDisplay();
        clearMessage();
        resultOverlay.classList.remove('show');
        startBtn.textContent = 'Restart Game';
        nextLevel();
    }

    // Proceed to next level
    function nextLevel() {
        if (!gameActive) return;
        
        playerTurn = false;
        nextBtn.disabled = true;
        clearCells();
        
        // Increase grid size every 3 levels (max 6x6)
        if (level % 3 === 0 && gridSize < 6) {
            gridSize++;
        }
        
        createGrid();
        generatePattern();
        showPattern();
    }

    // Generate a random pattern
    function generatePattern() {
        pattern = [];
        const patternLength = Math.min(3 + Math.floor(level / 2), gridSize * gridSize - 2);
        
        while (pattern.length < patternLength) {
            const randomIndex = Math.floor(Math.random() * gridSize * gridSize);
            if (!pattern.includes(randomIndex)) {
                pattern.push(randomIndex);
            }
        }
    }

    // Display the pattern to memorize
    function showPattern() {
        // Calculate display time (decreases with level but not less than 1500ms)
        const baseTime = 2500;
        const decreasePerLevel = 100;
        const minDisplayTime = 1500;
        const displayTime = Math.max(minDisplayTime, baseTime - (level * decreasePerLevel));
        
        // Flip animation for pattern cells
        pattern.forEach(index => {
            cells[index].classList.add('highlight');
        });

        setTimeout(() => {
            pattern.forEach(index => {
                cells[index].classList.remove('highlight');
            });
            playerTurn = true;
        }, displayTime);
    }

    // Handle cell clicks
    function handleCellClick(e) {
        if (!playerTurn || !gameActive) return;
        
        const cell = e.currentTarget;
        const index = parseInt(cell.dataset.index);
        
        if (pattern.includes(index)) {
            cell.classList.add('correct');
            
            // Check if all correct cells were clicked
            const allCorrect = pattern.every(i => 
                cells[i].classList.contains('correct')
            );
            
            if (allCorrect) {
                playerTurn = false;
                score += level * 10;
                level++;
                updateDisplay();
                showMessage('Correct!', 'success');
                nextBtn.disabled = false;
            }
        } else {
            cell.classList.add('wrong');
            lives--;
            updateDisplay();
            
            if (lives <= 0) {
                playerTurn = false;
                gameActive = false;
                showGameOver(false);
            } else {
                showMessage(`Wrong! ${lives} ${lives === 1 ? 'life' : 'lives'} left`, 'error');
            }
        }
    }

    // Clear cell classes
    function clearCells() {
        cells.forEach(cell => {
            cell.classList.remove('highlight', 'correct', 'wrong');
        });
    }

    // Update display
    function updateDisplay() {
        levelDisplay.textContent = level;
        scoreDisplay.textContent = score;
        livesDisplay.textContent = lives;
    }

    // Show game over/win screen
    function showGameOver(isWin) {
        finalScoreDisplay.textContent = score;
        resultTitle.textContent = isWin ? 'You Win!' : 'Game Over!';
        resultOverlay.classList.add('show');
    }

    // Show message
    function showMessage(text, type) {
        messageDisplay.textContent = text;
        messageDisplay.className = `message ${type}`;
    }

    // Clear message
    function clearMessage() {
        messageDisplay.textContent = '';
        messageDisplay.className = 'message';
    }

    // Event Listeners
    startBtn.addEventListener('click', startGame);
    nextBtn.addEventListener('click', nextLevel);
    restartBtn.addEventListener('click', startGame);

    // Initialize on load
    initGame();
});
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