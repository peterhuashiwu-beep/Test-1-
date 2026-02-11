const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const restartBtn = document.getElementById("restart");

const gravity = 0.38;
const flap = -6.5;
const pipeWidth = 62;
const pipeGap = 155;
const pipeSpawnInterval = 95;
const scrollSpeed = 2.2;

let bird;
let pipes;
let frame;
let score;
let best = Number(localStorage.getItem("miniFlappyBest") || 0);
let gameOver;

bestEl.textContent = `Best: ${best}`;

function reset() {
  bird = {
    x: 90,
    y: canvas.height / 2,
    vy: 0,
    radius: 14,
  };
  pipes = [];
  frame = 0;
  score = 0;
  gameOver = false;
  scoreEl.textContent = "Score: 0";
}

function spawnPipe() {
  const topHeight = 70 + Math.random() * (canvas.height - pipeGap - 180);
  pipes.push({
    x: canvas.width,
    top: topHeight,
    passed: false,
  });
}

function flapBird() {
  if (gameOver) {
    reset();
  }
  bird.vy = flap;
}

function collidesWithPipe(pipe) {
  const inX = bird.x + bird.radius > pipe.x && bird.x - bird.radius < pipe.x + pipeWidth;
  const hitsTop = bird.y - bird.radius < pipe.top;
  const hitsBottom = bird.y + bird.radius > pipe.top + pipeGap;
  return inX && (hitsTop || hitsBottom);
}

function update() {
  if (gameOver) return;

  frame += 1;

  bird.vy += gravity;
  bird.y += bird.vy;

  if (frame % pipeSpawnInterval === 0) {
    spawnPipe();
  }

  for (const pipe of pipes) {
    pipe.x -= scrollSpeed;

    if (!pipe.passed && pipe.x + pipeWidth < bird.x) {
      pipe.passed = true;
      score += 1;
      scoreEl.textContent = `Score: ${score}`;
    }

    if (collidesWithPipe(pipe)) {
      gameOver = true;
    }
  }

  pipes = pipes.filter((pipe) => pipe.x + pipeWidth > -10);

  if (bird.y - bird.radius < 0 || bird.y + bird.radius > canvas.height) {
    gameOver = true;
  }

  if (gameOver) {
    best = Math.max(best, score);
    localStorage.setItem("miniFlappyBest", String(best));
    bestEl.textContent = `Best: ${best}`;
  }
}

function drawBackground() {
  ctx.fillStyle = "#8dd9ff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#6cc86f";
  ctx.fillRect(0, canvas.height - 70, canvas.width, 70);
}

function drawPipes() {
  ctx.fillStyle = "#2f9e44";
  for (const pipe of pipes) {
    ctx.fillRect(pipe.x, 0, pipeWidth, pipe.top);
    ctx.fillRect(pipe.x, pipe.top + pipeGap, pipeWidth, canvas.height - (pipe.top + pipeGap));
  }
}

function drawBird() {
  ctx.beginPath();
  ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd43b";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(bird.x + 4, bird.y - 4, 3, 0, Math.PI * 2);
  ctx.fillStyle = "#000";
  ctx.fill();
}

function drawOverlay() {
  if (!gameOver) {
    if (frame < 120) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.font = "24px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Tap / Space to start", canvas.width / 2, canvas.height / 2 - 120);
    }
    return;
  }

  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#fff";
  ctx.font = "bold 38px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2 - 40);

  ctx.font = "22px sans-serif";
  ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2);
  ctx.fillText("Press Space or Restart", canvas.width / 2, canvas.height / 2 + 40);
}

function render() {
  drawBackground();
  drawPipes();
  drawBird();
  drawOverlay();
}

function loop() {
  update();
  render();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    flapBird();
  }
});

canvas.addEventListener("pointerdown", flapBird);
restartBtn.addEventListener("click", reset);

reset();
loop();
