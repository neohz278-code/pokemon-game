const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Constants
const TILE_SIZE = 40;
const COLS = 20; // 800 / 40
const ROWS = 15; // 600 / 40

// Assets
const assets = {
    player: new Image(),
    tiles: new Image(),
    pokemon: new Image(),
    pokeball: new Image()
};

let assetsLoaded = 0;
const totalAssets = 4;

function onAssetLoad() {
    assetsLoaded++;
    if (assetsLoaded === totalAssets) {
        console.log("All assets loaded");
        gameLoop();
    }
}

assets.player.onload = onAssetLoad;
assets.tiles.onload = onAssetLoad;
assets.pokemon.onload = onAssetLoad;
assets.pokeball.onload = onAssetLoad;

assets.player.src = 'assets/images/player.png';
assets.tiles.src = 'assets/images/tiles.png';
assets.pokemon.src = 'assets/images/pokemon.png';
assets.pokeball.src = 'assets/images/pokeball.png';

// Game State
const STATE = {
    EXPLORING: 'EXPLORING',
    ENCOUNTER: 'ENCOUNTER',
    INVENTORY: 'INVENTORY'
};
let currentState = STATE.EXPLORING;

// UI Elements
const uiEncounter = document.getElementById('encounter-ui');
const uiInventory = document.getElementById('inventory-ui');
const elPokemonName = document.getElementById('pokemon-name');
const elPokemonDisplay = document.getElementById('pokemon-display');
const elPokeballCountEncounter = document.getElementById('pokeball-count-encounter');
const elPokeballCountHud = document.getElementById('pokeball-count-hud');
const elMessageLog = document.getElementById('message-log');
const elPokemonList = document.getElementById('pokemon-list');

// Game Objects
class Pokemon {
    constructor(name, catchRate = 0.4) {
        this.name = name;
        this.catchRate = catchRate;
    }
}

class Pokeball {
    constructor() {
        this.isThrown = false;
    }

    throw() {
        this.isThrown = true;
        // Animation logic could be added here
    }
}

class GameMap {
    constructor() {
        this.grid = [];
        this.generate();
    }

    generate() {
        for (let y = 0; y < ROWS; y++) {
            let row = [];
            for (let x = 0; x < COLS; x++) {
                // 15% chance of bush
                row.push(Math.random() < 0.15 ? 1 : 0);
            }
            this.grid.push(row);
        }
    }

    draw() {
        for (let y = 0; y < ROWS; y++) {
            for (let x = 0; x < COLS; x++) {
                // Draw Grass
                ctx.fillStyle = '#5C9E66';
                ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);

                // Draw Bush
                if (this.grid[y][x] === 1) {
                    ctx.fillStyle = '#2E5A34';
                    ctx.beginPath();
                    ctx.arc(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2, TILE_SIZE / 2.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
    }

    isBush(x, y) {
        if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return false;
        return this.grid[y][x] === 1;
    }
}

class Player {
    constructor() {
        this.x = 1;
        this.y = 1;
        this.pokeballs = 5;
        this.caughtPokemons = [];
        this.catchBonus = 0; // From X key
    }

    move(dx, dy) {
        const newX = this.x + dx;
        const newY = this.y + dy;

        if (newX >= 0 && newX < COLS && newY >= 0 && newY < ROWS) {
            this.x = newX;
            this.y = newY;

            // Check encounter
            if (map.isBush(newX, newY)) {
                if (Math.random() < 0.3) { // 30% chance in bush
                    startEncounter();
                }
            }
        }
    }

    draw() {
        // Draw player sprite
        if (assets.player.complete && assets.player.naturalWidth > 0) {
            ctx.drawImage(assets.player, this.x * TILE_SIZE, this.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        } else {
            ctx.fillStyle = 'red';
            ctx.fillRect(this.x * TILE_SIZE + 5, this.y * TILE_SIZE + 5, TILE_SIZE - 10, TILE_SIZE - 10);
        }
    }
}

// Globals
const map = new GameMap();
const player = new Player();
let currentWildPokemon = null;

// Pokemon Data
const POKEMON_NAMES = ["Pikachu", "Charmander", "Bulbasaur", "Squirtle", "Eevee"];

function startEncounter() {
    currentState = STATE.ENCOUNTER;

    // Generate random pokemon
    const name = POKEMON_NAMES[Math.floor(Math.random() * POKEMON_NAMES.length)];
    currentWildPokemon = new Pokemon(name);

    // Reset bonus
    player.catchBonus = 0;

    // Update UI
    elPokemonName.textContent = name;
    elPokeballCountEncounter.textContent = player.pokeballs;
    elMessageLog.textContent = "";

    // Show sprite in UI
    elPokemonDisplay.innerHTML = '';
    const img = document.createElement('img');
    img.src = assets.pokemon.src; // Use the sheet
    elPokemonDisplay.appendChild(img);

    uiEncounter.classList.remove('hidden');
}

function endEncounter(caught) {
    uiEncounter.classList.add('hidden');
    currentState = STATE.EXPLORING;
    currentWildPokemon = null;
    updateHud();
}

function updateHud() {
    elPokeballCountHud.textContent = player.pokeballs;
}

function updateInventoryUI() {
    elPokemonList.innerHTML = '';
    player.caughtPokemons.forEach(p => {
        const li = document.createElement('li');
        li.textContent = p.name + " (Caught!)";
        elPokemonList.appendChild(li);
    });
}

function saveGame() {
    const data = {
        pokeballs: player.pokeballs,
        caughtPokemons: player.caughtPokemons,
        x: player.x,
        y: player.y
    };
    localStorage.setItem('pokemonGameSave', JSON.stringify(data));
    alert("Game Saved!");
}

function loadGame() {
    const saved = localStorage.getItem('pokemonGameSave');
    if (saved) {
        const data = JSON.parse(saved);
        player.pokeballs = data.pokeballs;
        player.caughtPokemons = data.caughtPokemons;
        player.x = data.x;
        player.y = data.y;
        updateHud();
        console.log("Game Loaded");
    }
}

// Input Handling
window.addEventListener('keydown', (e) => {
    if (currentState === STATE.EXPLORING) {
        switch (e.key) {
            case 'ArrowUp': player.move(0, -1); break;
            case 'ArrowDown': player.move(0, 1); break;
            case 'ArrowLeft': player.move(-1, 0); break;
            case 'ArrowRight': player.move(1, 0); break;
            case 'a':
            case 'A':
                currentState = STATE.INVENTORY;
                updateInventoryUI();
                uiInventory.classList.remove('hidden');
                break;
            case 'z':
            case 'Z':
                saveGame();
                break;
        }
    } else if (currentState === STATE.ENCOUNTER) {
        switch (e.key) {
            case 'q':
            case 'Q':
                attemptCatch();
                break;
            case 'x':
            case 'X':
                if (player.catchBonus < 0.3) {
                    player.catchBonus += 0.1;
                    elMessageLog.textContent = "Focused! Catch chance increased!";
                } else {
                    elMessageLog.textContent = "Max focus reached!";
                }
                break;
        }
    } else if (currentState === STATE.INVENTORY) {
        if (e.key === 'a' || e.key === 'A') {
            uiInventory.classList.add('hidden');
            currentState = STATE.EXPLORING;
        }
    }
});

function attemptCatch() {
    if (player.pokeballs <= 0) {
        elMessageLog.textContent = "No Pokeballs left!";
        setTimeout(() => endEncounter(false), 1000);
        return;
    }

    player.pokeballs--;
    elPokeballCountEncounter.textContent = player.pokeballs;
    updateHud();

    const totalChance = currentWildPokemon.catchRate + player.catchBonus;
    const roll = Math.random();

    if (roll < totalChance) {
        elMessageLog.textContent = `Gotcha! ${currentWildPokemon.name} was caught!`;
        player.caughtPokemons.push(currentWildPokemon);
        setTimeout(() => endEncounter(true), 1500);
    } else {
        elMessageLog.textContent = "Aargh! Almost had it!";
        // Chance to flee?
        if (Math.random() < 0.5) {
            setTimeout(() => {
                elMessageLog.textContent = `${currentWildPokemon.name} fled!`;
                setTimeout(() => endEncounter(false), 1000);
            }, 1000);
        }
    }
}

// Game Loop
function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    map.draw();
    player.draw();

    requestAnimationFrame(gameLoop);
}

// Init
loadGame();
// If images fail to load (e.g. local file restrictions), start anyway after a timeout
setTimeout(() => {
    if (assetsLoaded < totalAssets) {
        console.log("Starting with missing assets...");
        gameLoop();
    }
}, 1000);
