const cardsArray = [
  "card1", "card2", "card3", "card4", "card5"
];

let gameGrid = [...cardsArray, ...cardsArray]; // total 10 cards
let flippedCards = [];
let matchedPairs = 0;

const board = document.getElementById("game-board");
const toast = document.getElementById("toast");

// Shuffle the cards
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}
shuffle(gameGrid);

// Create cards
function createBoard() {
  board.innerHTML = "";
  gameGrid.forEach((name, index) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.name = name;
    card.dataset.index = index;

    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front">
          <img src="image/${name}.jpeg" alt="${name}" />
        </div>
        <div class="card-back">
          <img src="image/bg.jpg" alt="back" />
        </div>
      </div>
    `;

    card.addEventListener("click", flipCard);
    board.appendChild(card);
  });
}

// Flip logic
function flipCard() {
  const card = this;
  if (card.classList.contains("flipped") || flippedCards.length === 2) return;

  card.classList.add("flipped");
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    checkMatch();
  }
}

// Match check
function checkMatch() {
  const [card1, card2] = flippedCards;
  const name1 = card1.dataset.name;
  const name2 = card2.dataset.name;

  if (name1 === name2) {
    showToast("✅ Match found!");
    matchedPairs++;
    flippedCards = [];

    if (matchedPairs === cardsArray.length) {
      setTimeout(() => {
        showToast("🎉 You matched all cards!");
      }, 600);
    }
  } else {
    showToast("❌ Not a match");
    setTimeout(() => {
      card1.classList.remove("flipped");
      card2.classList.remove("flipped");
      flippedCards = [];
    }, 1000);
  }
}

// Toast message
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  const handler = () => {
    toast.classList.remove("show");
    window.removeEventListener("click", handler);
  };

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);

  // Dismiss on click anywhere
  window.addEventListener("click", handler, { once: true });
}

// Restart button
document.getElementById("restart").addEventListener("click", () => {
  matchedPairs = 0;
  flippedCards = [];
  shuffle(gameGrid);
  createBoard();
});

createBoard();
