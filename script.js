const board = document.querySelector(".board");
const hightScoreBox = document.querySelector(".highScore");
const scoreBox = document.querySelector(".score");
const timeBox = document.querySelector(".time");
const modal = document.querySelector(".modal");
const startBtn = document.querySelector("#startBtn");
const restartBtn = document.querySelector("#restartBtn");
const startGameDiv = document.querySelector(".start-game");
const restartGameDiv = document.querySelector(".restart-game");

const blockHeight = 30;
const blockWidth = 30;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

let snake = [{ x: 4, y: 4 }];

let food = {
  x: Math.floor(Math.random() * rows),
  y: Math.floor(Math.random() * cols),
};

let intervalId = null;
let direction = "down";

let score = 0;
let highScore = Number(localStorage.getItem("highscore")) || 0;

hightScoreBox.textContent = `High Score : ${highScore}`;
scoreBox.textContent = `Score : ${score}`;

let time = 0;
let timerId = null;

let blocks = [];

// Start Game
startBtn.addEventListener("click", () => {
  startGameDiv.style.display = "none";
  modal.style.display = "none";

  // Clear any previous interval
  clearInterval(intervalId);
  clearInterval(timerId);

  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.add("snake");
  });

  intervalId = setInterval(() => {
    render();
  }, 300);

  // Start timer
  timerId = setInterval(() => {
    time++;

    let minutes = Math.floor(time / 60);
    let seconds = time % 60;

    timeBox.textContent = `Time : ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, 1000);
});

restartBtn.addEventListener("click", restartGame);

function restartGame() {
  // Stop previous intervals
  clearInterval(intervalId);
  clearInterval(timerId);

  // Remove old food
  blocks[`${food.x}-${food.y}`].classList.remove("food");

  // Remove old snake
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("snake");
  });

  modal.style.display = "none";
  restartGameDiv.style.display = "none";

  // Reset snake
  snake = [{ x: 4, y: 4 }];

  blocks["4-4"].classList.add("snake");

  // Reset direction
  direction = "down";

  // Reset score
  score = 0;
  scoreBox.textContent = `Score : ${score}`;

  // Reset timer
  time = 0;
  timeBox.textContent = "Time : 00:00";

  // Generate new food
  food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols),
  };

  // Start new game
  intervalId = setInterval(() => {
    render();
  }, 300);

  timerId = setInterval(() => {
    time++;

    let minutes = Math.floor(time / 60);
    let seconds = time % 60;

    timeBox.textContent = `Time : ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, 1000);
}

// Set direction for the snake
addEventListener("keydown", (event) => {
  event.preventDefault();

  // Prevent opposite direction movement
  if (event.key === "ArrowUp" && direction !== "down") {
    direction = "up";
  } else if (event.key === "ArrowDown" && direction !== "up") {
    direction = "down";
  } else if (event.key === "ArrowLeft" && direction !== "right") {
    direction = "left";
  } else if (event.key === "ArrowRight" && direction !== "left") {
    direction = "right";
  }
});

// Create board blocks
for (let i = 0; i < rows; i++) {
  for (let j = 0; j < cols; j++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${i}-${j}`] = block;
  }
}

// Display the snake
function render() {
  let head = null;

  // Display food
  blocks[`${food.x}-${food.y}`].classList.add("food");

  // Calculate next head position
  if (direction === "left") {
    head = { x: snake[0].x, y: snake[0].y - 1 };
  } else if (direction === "right") {
    head = { x: snake[0].x, y: snake[0].y + 1 };
  } else if (direction === "down") {
    head = { x: snake[0].x + 1, y: snake[0].y };
  } else if (direction === "up") {
    head = { x: snake[0].x - 1, y: snake[0].y };
  }

  // Check wall collision
  if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
    clearInterval(intervalId);
    clearInterval(timerId);

    restartGameDiv.style.display = "flex";
    modal.style.display = "flex";

    return;
  }

  // Check whether snake is eating food
  const eatingFood = head.x === food.x && head.y === food.y;

  // Check self collision
  // If not eating, the tail will move, so exclude the last segment.
  const bodyToCheck = eatingFood ? snake : snake.slice(0, -1);

  if (
    bodyToCheck.some((segment) => segment.x === head.x && segment.y === head.y)
  ) {
    clearInterval(intervalId);
    clearInterval(timerId);

    restartGameDiv.style.display = "flex";
    modal.style.display = "flex";

    return;
  }

  // Remove old snake appearance
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("snake");
  });

  // Eating the food
  if (eatingFood) {
    // Remove old food
    blocks[`${food.x}-${food.y}`].classList.remove("food");

    // Increase score
    score += 10;
    scoreBox.textContent = `Score : ${score}`;

    // Update high score
    if (score > highScore) {
      highScore = score;
      hightScoreBox.textContent = `High Score : ${highScore}`;

      localStorage.setItem("highscore", highScore.toString());
    }

    // Add new head without removing tail
    snake.unshift(head);

    // Generate new food at a position not occupied by snake
    let availablePositions = [];

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const occupied = snake.some(
          (segment) => segment.x === i && segment.y === j,
        );

        if (!occupied) {
          availablePositions.push({ x: i, y: j });
        }
      }
    }

    // If no empty position remains, player wins
    if (availablePositions.length === 0) {
      clearInterval(intervalId);
      clearInterval(timerId);

      restartGameDiv.querySelector("h3").textContent = "You Win!";
      restartGameDiv.style.display = "flex";
      modal.style.display = "flex";

      snake.forEach((segment) => {
        blocks[`${segment.x}-${segment.y}`].classList.add("snake");
      });

      return;
    }

    // Select random available position
    const randomIndex = Math.floor(Math.random() * availablePositions.length);

    food = availablePositions[randomIndex];

    // Display new food
    blocks[`${food.x}-${food.y}`].classList.add("food");
  } else {
    // Move snake forward without increasing length
    snake.unshift(head);
    snake.pop();
  }

  // Display updated snake
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.add("snake");
  });
}
