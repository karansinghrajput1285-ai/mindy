let colorPool = [];
let secretCode = [];
let currentGuess = [];
let attemptsLeft = 10;

function startGame() {
    currentGuess = [];
    document.getElementById("player-guess").innerHTML = "";
    document.getElementById("feedback").innerHTML = "";
    document.getElementById("toast-container").innerHTML = "";

    const difficulty = document.getElementById("difficulty").value;

    if (difficulty === "easy") {
        colorPool = ["red", "blue", "green", "yellow"];
    } else if (difficulty === "medium") {
        colorPool = ["red", "blue", "green", "yellow", "purple"];
    } else {
        colorPool = ["red", "blue", "green", "yellow", "purple", "orange"];
    }

    secretCode = generateSecretCode();
    attemptsLeft = 10;
    document.getElementById("attempt-count").innerText = attemptsLeft;
    renderColorOptions();
    updatePlayerInput();
}

/*function generateSecretCode() {
    const shuffled = colorPool.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 4); // Unique colors
}*/
function generateSecretCode() {
    const tempColors = [...colorPool]; // Make a fresh copy
    const shuffled = [];

    while (shuffled.length < 4) {
        const randIndex = Math.floor(Math.random() * tempColors.length);
        shuffled.push(tempColors.splice(randIndex, 1)[0]);
    }

    return shuffled;
}

function renderColorOptions() {
    const container = document.getElementById("color-options");
    container.innerHTML = "";
    colorPool.forEach(color => {
        const btn = document.createElement("button");
        btn.className = "color-button";
        btn.style.backgroundColor = color;
        btn.onclick = () => selectColor(color);
        container.appendChild(btn);
    });
}

function selectColor(color) {
    const index = currentGuess.indexOf(color);

    if (index !== -1) {
        currentGuess.splice(index, 1);
        showToast(`❎ Removed ${color.toUpperCase()} from your guess.`);
    } else if (currentGuess.length < 4) {
        currentGuess.push(color);
        showToast(`✅ Added ${color.toUpperCase()} to your guess.`);
    } else {
        showToast("⚠️ You can only select 4 unique colors!");
    }

    updatePlayerInput();
}

function updatePlayerInput() {
    const container = document.getElementById("player-guess");
    container.innerHTML = "";

    currentGuess.forEach(color => {
        const btn = document.createElement("button");
        btn.style.backgroundColor = color;
        container.appendChild(btn);
    });
}

function submitGuess() {
    if (currentGuess.length !== 4) {
        showToast("❗ Select exactly 4 colors!");
        return;
    }

    const feedback = checkGuess(currentGuess);
    const correctColors = feedback.correctPositions + feedback.correctColors;

    if (feedback.correctPositions === 4) {
        showToast("🎉 You win! Perfect guess!");
        disableGame();
    } else {
        if (correctColors > 0) {
            showToast(`🎯 You guessed ${correctColors} correct color${correctColors > 1 ? "s" : ""}, ${feedback.correctColors} in wrong position.`);
        } else {
            showToast("❌ None of the colors are correct.");
        }
    }

    attemptsLeft--;
    document.getElementById("attempt-count").innerText = attemptsLeft;

    if (attemptsLeft === 0 && feedback.correctPositions < 4) {
        showToast("😢 You lost! Code was: " + secretCode.join(", "));
        disableGame();
    }

    currentGuess = [];
    updatePlayerInput();
}

function checkGuess(guess) {
    let correctPositions = 0;
    let correctColors = 0;

    let codeCopy = [...secretCode];
    let guessCopy = [...guess];

    // Check exact match
    for (let i = 0; i < 4; i++) {
        if (guess[i] === codeCopy[i]) {
            correctPositions++;
            codeCopy[i] = guessCopy[i] = null;
        }
    }

    // Check wrong position
    for (let i = 0; i < 4; i++) {
        if (guessCopy[i] && codeCopy.includes(guessCopy[i])) {
            correctColors++;
            codeCopy[codeCopy.indexOf(guessCopy[i])] = null;
        }
    }

    return { correctPositions, correctColors };
}

function disableGame() {
    colorPool = [];
    document.getElementById("color-options").innerHTML = "";
}

function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerText = message;
    document.getElementById("toast-container").appendChild(toast);

    const timeoutId = setTimeout(() => {
        toast.remove();
        document.removeEventListener("click", clickHandler);
    }, 8000);

    const clickHandler = () => {
        toast.remove();
        clearTimeout(timeoutId);
        document.removeEventListener("click", clickHandler);
    };

    setTimeout(() => {
        document.addEventListener("click", clickHandler);
    }, 100);
}

// Start default game
window.onload = startGame;
// How to Play Modal functionality
document.getElementById("how-to-play-btn").addEventListener("click", function() {
    document.getElementById("how-to-play-modal").style.display = "block";
});

document.querySelector(".close-modal").addEventListener("click", function() {
    document.getElementById("how-to-play-modal").style.display = "none";
});

// Close modal when clicking outside content
window.addEventListener("click", function(event) {
    const modal = document.getElementById("how-to-play-modal");
    if (event.target === modal) {
        modal.style.display = "none";
    }
});