(function() {
console.log("snake.js: loaded (injected).");

const cfg = window.__SNAKE_CONFIG || {};
const gameSpeed = Number.isFinite(cfg.gameSpeed) ? cfg.gameSpeed : 135;
console.log("snake.js: gameSpeed =", gameSpeed, " (from window.__SNAKE_CONFIG)", cfg);

if (document.getElementById("snakeCanvas")) {
  console.warn("snake.js: canvas already exists — aborting duplicate init.");
  return;
}

const tileSize = 40;
const mapW = 1880;
const mapH = 920;
const cols = Math.floor(mapW / tileSize);
const rows = Math.floor(mapH / tileSize);
const maxX = mapW - tileSize;
const maxY = mapH - tileSize;

const canvas = document.createElement("canvas");
canvas.id = "snakeCanvas";
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
canvas.style.position = "fixed";
canvas.style.top = "0";
canvas.style.left = "0";
canvas.style.zIndex = "999999";
canvas.style.background = "transparent";
canvas.tabIndex = 1;
document.body.appendChild(canvas);
setTimeout(() => {
  canvas.focus();
}, 0);
const ctx = canvas.getContext("2d");
console.log("snake.js: canvas created");

const headImg = new Image();
headImg.src = browser.runtime.getURL ? browser.runtime.getURL("assets/head.png") : chrome.runtime.getURL("assets/head.png");
const bodyImg = new Image();
bodyImg.src = browser.runtime.getURL ? browser.runtime.getURL("assets/body.png") : chrome.runtime.getURL("assets/body.png");
const fruitImg = new Image();
fruitImg.src = browser.runtime.getURL ? browser.runtime.getURL("assets/apple.png") : chrome.runtime.getURL("assets/apple.png");

let colsTiles = cols, rowsTiles = rows;

function randTilePos() {
  return {
    x: Math.floor(Math.random() * colsTiles) * tileSize,
    y: Math.floor(Math.random() * rowsTiles) * tileSize
  };
}
function randHeadSpawn(){
  return {
    x : Math.floor(colsTiles / 2) * tileSize,
    y : Math.floor(rowsTiles / 2) * tileSize
  };
}

let headPos = randHeadSpawn();
let direction = "RIGHT";
let nextDirection = "RIGHT";
let snake = [{ x: headPos.x, y: headPos.y, dir: direction }];
let snakeLength = 1;
let fruit = randTilePos();
let highscore = 0;
let score = 0;
let isGameOver = false;

fruitImg.onload = () => console.log("snake.js: fruit image loaded");
headImg.onload = () => console.log("snake.js: head image loaded");
bodyImg.onload = () => console.log("snake.js: body image loaded");

function drawGameOver() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "white";
  ctx.font = "bold 72px Arial";
  ctx.textAlign = "center";
  ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 40);
  ctx.font = "36px Arial";
  ctx.fillText(`Score : ${score}`, canvas.width / 2, canvas.height / 2 + 20);
  ctx.fillText(`Highscore : ${highscore}`, canvas.width / 2, canvas.height / 2 + 70);
  ctx.font = "28px Arial";
  ctx.fillText("Press a key to restart.", canvas.width / 2, canvas.height / 2 + 140);
}

document.addEventListener("keydown", () => {
  if (isGameOver) {
    isGameOver = false;
    score = 0;
    snakeLength = 1;
    headPos = randTilePos();
    direction = "RIGHT";
    nextDirection = "RIGHT";
    snake = [{ x: headPos.x, y: headPos.y, dir: direction }];
    fruit = randTilePos();
  }
});

canvas.addEventListener("keydown", (e) => {
  const keys = ["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"];
  if (!keys.includes(e.key)) return;
  e.preventDefault();
  if (isGameOver) return;
  switch(e.key) {
    case "ArrowUp": if (direction !== "DOWN") nextDirection = "UP"; break;
    case "ArrowDown": if (direction !== "UP") nextDirection = "DOWN"; break;
    case "ArrowLeft": if (direction !== "RIGHT") nextDirection = "LEFT"; break;
    case "ArrowRight": if (direction !== "LEFT") nextDirection = "RIGHT"; break;
  }
});

console.log("snake.js: starting main loop with", gameSpeed, "ms per frame");

const loop = setInterval(() => {
  if (isGameOver) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGameOver();
    return;
  }

  direction = nextDirection;
  let newX = snake[0].x;
  let newY = snake[0].y;

  switch(direction) {
    case "UP": newY -= tileSize; break;
    case "DOWN": newY += tileSize; break;
    case "LEFT": newX -= tileSize; break;
    case "RIGHT": newX += tileSize; break;
  }

  if (newX < 0 || newX > maxX || newY < 0 || newY > maxY) {
    highscore = Math.max(highscore, score);
    isGameOver = true;
    browser.storage.local.set({ snakeScore: score, snakeHighscore: highscore });
    return; 
  }

  snake.unshift({ x: newX, y: newY, dir: direction });

  if (newX === fruit.x && newY === fruit.y) {
    snakeLength++;
    score = snakeLength - 1;
    let tries = 0;
    do {
      fruit = randTilePos();
      tries++;
      if (tries > 1000) break;
    } while (snake.some(s => s.x === fruit.x && s.y === fruit.y));
  }

  while (snake.length > snakeLength) snake.pop();

  for (let i = 1; i < snake.length; i++) {
    if (snake[0].x === snake[i].x && snake[0].y === snake[i].y) {
      highscore = Math.max(highscore, score);
      isGameOver = true;
      browser.storage.local.set({ snakeScore: score, snakeHighscore: highscore });
    }
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (fruitImg.complete && fruitImg.naturalWidth !== 0) {
    ctx.drawImage(fruitImg, fruit.x, fruit.y, tileSize, tileSize);
  } else {
    ctx.fillStyle = "red";
    ctx.fillRect(fruit.x, fruit.y, tileSize, tileSize);
  }

  for (let i = 1; i < snake.length; i++) {
    const seg = snake[i];
    ctx.save();
    ctx.translate(seg.x + tileSize/2, seg.y + tileSize/2);
    let angle = 0;
    switch(seg.dir) {
      case "UP": angle = Math.PI/2; break;
      case "DOWN": angle = -Math.PI/2; break;
      case "LEFT": angle = 0; break;
      case "RIGHT": angle = Math.PI; break;
    }
    ctx.rotate(angle);
    if (bodyImg.complete && bodyImg.naturalWidth !== 0) {
      ctx.drawImage(bodyImg, -tileSize/2, -tileSize/2, tileSize, tileSize);
    } else {
      ctx.fillStyle = "green";
      ctx.fillRect(-tileSize/2, -tileSize/2, tileSize, tileSize);
    }
    ctx.restore();
  }

  const h = snake[0];
  ctx.save();
  ctx.translate(h.x + tileSize/2, h.y + tileSize/2);
  let headAngle = 0;
  switch(h.dir) {
    case "UP": headAngle = Math.PI/2; break;
    case "DOWN": headAngle = -Math.PI/2; break;
    case "LEFT": headAngle = 0; break;
    case "RIGHT": headAngle = Math.PI; break;
  }
  ctx.rotate(headAngle);
  if (headImg.complete && headImg.naturalWidth !== 0) {
    ctx.drawImage(headImg, -tileSize/2, -tileSize/2, tileSize, tileSize);
  } else {
    ctx.fillStyle = "blue";
    ctx.fillRect(-tileSize/2, -tileSize/2, tileSize, tileSize);
  }
  ctx.restore();

}, gameSpeed);

})();
