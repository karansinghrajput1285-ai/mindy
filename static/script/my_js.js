let gameCard = dynamicGameCard;


let gameHTML = '';

gameCard.forEach((game) => {
    gameHTML += `
    <div class="game-card">
        <img src="static/style/image/${game.image}" alt="${game.image}"><br>
        <p>${game.name}</p>
        <button class="play-btn" onclick="playGame('${game.name}')">Play</button>
        <button class="info-btn" onclick="Info('${game.name}')">Info</button>
    </div>
    `;
});

console.log(gameHTML);

document.querySelector('.js-game-container').innerHTML= gameHTML ;
// Check if admin is logged in (based on localStorage)
const isAdminLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';

if (isAdminLoggedIn) {
    const addBtn = document.getElementById("add-game-btn");
    if (addBtn) addBtn.style.display = "inline-block";
}

function playGame(gameName) {
    window.open(`/static/script/game-script/${gameName}/${gameName}.html`, '_blank');
}

async function Info(gameName) {
    try {
        const response = await fetch(`/static/script/game-script/${gameName}/info.txt`);
        if (!response.ok) throw new Error("Info file not found");
        const gameInfo = await response.text();
        
        const infoHTML = `
            <div class="game-info-container">
                <div class="game-info-card">
                    <h2>${gameName}</h2>
                    <div class="game-info-content">${formatGameInfo(gameInfo)}</div>
                    <button class="play-btn" onclick="playGame('${gameName}')">Play Now</button>
                    <button class="back-btn" onclick="returnToGames()">Back to Games</button>
                </div>
            </div>
        `;
        
        document.querySelector('.js-game-container').innerHTML = infoHTML;
    } catch (error) {
        document.querySelector('.js-game-container').innerHTML = `
            <div class="game-info-container">
                <div class="game-info-card">
                    <h2>${gameName}</h2>
                    <p>No information available for this game.</p>
                    <button class="back-btn" onclick="returnToGames()">Back to Games</button>
                </div>
            </div>
        `;
        console.error("Error loading game info:", error);
    }
}

// Helper function to format the info text (preserves line breaks)
function formatGameInfo(text) {
    return text.split('\n').map(paragraph => 
        `<p>${paragraph}</p>`
    ).join('');
}
// Show login form
function log_in_page() {
    const loginForm = document.getElementById("login-form");
    if (loginForm) loginForm.style.display = "block";
}

// Show add game form
function showAddGameForm() {
    const addGameForm = document.getElementById("add-game-form");
    if (addGameForm) addGameForm.style.display = "block";
}

// Optional: logout function
function logout() {
    localStorage.removeItem('adminLoggedIn');
    location.reload();
}
// Add this near the top of my_js.js (after the gameCard declaration)
function filterGames(searchTerm) {
    searchTerm = searchTerm.toLowerCase();
    const filteredGames = dynamicGameCard.filter(game => 
        game.name.toLowerCase().includes(searchTerm)
    );
    
    let gameHTML = '';
    filteredGames.forEach((game) => {
        gameHTML += `
            <div class="game-card" id="game1">
                <img src="static/style/image/${game.image}" alt="${game.image}"><br>
                <p>${game.name}</p>
                <button class="play-btn" onclick="playGame('${game.name}')">Play</button>
                <button class="info-btn" onclick="Info('${game.name}')">Info</button>
            </div>
        `;
    });
    
    document.querySelector('.js-game-container').innerHTML = gameHTML;
}

// Add this event listener at the bottom of the file
document.querySelector('.search_bar input').addEventListener('input', (e) => {
    filterGames(e.target.value);
});

function showProjectInfo() {
    const noteHTML = `
        <div class="project-note">
            <h2>Project Information</h2>
            <p>This website is a work in progress and may contain some bugs.</p>
            <p>We're continuously working to improve the experience.</p>
            <button onclick="returnToGames()" class="home_menu">Back</button>
        </div>
    `;
    document.querySelector('.js-game-container').innerHTML = noteHTML;
}

function returnToGames() {
    // Re-render the games
    let gameHTML = '';
    dynamicGameCard.forEach((game) => {
        gameHTML += `
            <div class="game-card" id="game1">
                <img src="static/style/image/${game.image}" alt="${game.image}"><br>
                <p>${game.name}</p>
                <button class="play-btn" onclick="playGame('${game.name}')">Play</button>
                <button class="info-btn" onclick="Info('${game.name}')">Info</button>
            </div>
        `;
    });
    document.querySelector('.js-game-container').innerHTML = gameHTML;
}