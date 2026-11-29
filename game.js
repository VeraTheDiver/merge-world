
const SIZE = 25;

const objects = [
    { name: "Seed", emoji: "🌰" },
    { name: "Sprout", emoji: "🌱" },
    { name: "Plant", emoji: "🪴" },
    { name: "Flower", emoji: "🌷" },
    { name: "Bush", emoji: "🌳" },
    { name: "Magic Tree", emoji: "🌸" }
];

let board = Array(SIZE).fill(null);
let stars = 0;
let selected = null;
let taskLevel = 2;

const saved = localStorage.getItem("mergeWorldSave");

if (saved) {
    try {
        const data = JSON.parse(saved);

        if (
            Array.isArray(data.board) &&
            data.board.length === SIZE &&
            data.board.every(item =>
                item === null ||
                (Number.isInteger(item) &&
                 item >= 0 &&
                 item < objects.length)
            ) &&
            Number.isInteger(data.stars) &&
            data.stars >= 0 &&
            Number.isInteger(data.taskLevel) &&
            data.taskLevel >= 2 &&
            data.taskLevel < objects.length
        ) {
            board = data.board;
            stars = data.stars;
            taskLevel = data.taskLevel;
        }
    } catch (error) {
        console.log("Save could not be loaded.");
    }
}

// Create the game board
function renderBoard() {
    const boardElement = document.getElementById("board");

    boardElement.innerHTML = "";

    board.forEach((item, index) => {
        const cell = document.createElement("div");

        cell.className = "cell";

        if (item !== null) {
            cell.textContent = objects[item].emoji;
        }

        if (selected === index) {
            cell.classList.add("selected");
        }

        cell.addEventListener("click", () => {
            selectCell(index);
        });

        boardElement.appendChild(cell);
    });

    document.getElementById("stars").textContent = stars;

    document.getElementById("task").textContent =
        `Create a ${objects[taskLevel].name} ${objects[taskLevel].emoji}`;

    saveGame();
}

// Select cells and merge objects
function selectCell(index) {
    if (board[index] === null) {
        selected = null;
        renderBoard();
        return;
    }

    if (selected === null) {
        selected = index;
        renderBoard();
        return;
    }

    if (selected === index) {
        selected = null;
        renderBoard();
        return;
    }

    const first = board[selected];
    const second = board[index];

    if (first === second && first < objects.length - 1) {
        board[selected] = first + 1;
        board[index] = null;
    } else {
        selected = index;
    }

    selected = null;
    renderBoard();
}

// Generate a new object
function spawnObject() {
    const emptyCell = board.indexOf(null);

    if (emptyCell === -1) {
        alert("The board is full! Merge some objects first.");
        return;
    }

    board[emptyCell] = 0;
    renderBoard();
}

// Complete a task and receive stars
function completeTask() {
    const itemIndex = board.indexOf(taskLevel);

    if (itemIndex === -1) {
        alert("You haven't created the required object yet!");
        return;
    }

    // Remove the requested object
    board[itemIndex] = null;

    // Give the player stars
    const reward = (taskLevel + 1) * 2;
    stars += reward;

    alert(`Task completed! You earned ${reward} stars! ⭐`);

    // Move to the next task
    taskLevel++;

    // Start a new task cycle after the final object
    if (taskLevel >= objects.length) {
        taskLevel = 2;
    }

    renderBoard();
}

// Save progress on this device
function saveGame() {
    const data = {
        board,
        stars,
        taskLevel
    };

    localStorage.setItem(
        "mergeWorldSave",
        JSON.stringify(data)
    );
}

// Reset the game
function resetGame() {
    if (!confirm("Are you sure you want to restart?")) {
        return;
    }

    board = Array(SIZE).fill(null);
    stars = 0;
    selected = null;
    taskLevel = 2;

    renderBoard();
}

// Connect buttons
document.getElementById("spawn")
    .addEventListener("click", spawnObject);

document.getElementById("complete-task")
    .addEventListener("click", completeTask);

document.getElementById("reset")
    .addEventListener("click", resetGame);

// Initialize Telegram
if (window.Telegram?.WebApp) {
    const tg = window.Telegram.WebApp;

    tg.ready();
    tg.expand();
}

// Start the game
renderBoard();
